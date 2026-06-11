import { Injectable, OnDestroy, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Batalha, WsMessage } from '../models/pokemon.model';

@Injectable({ providedIn: 'root' })
export class WebsocketService implements OnDestroy {
  readonly connected = signal(false);
  readonly connectionError = signal('');
  readonly notifications = signal<WsMessage[]>([]);
  readonly lastBattle = signal<Batalha | null>(null);

  readonly pvpCodigo = signal('');
  readonly pvpJogadores = signal(0);
  readonly pvpProntos = signal(0);
  readonly pvpResultado = signal<Batalha | null>(null);
  readonly pvpErro = signal('');
  readonly pvpInfo = signal('');

  private socket: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  connect(): void {
    if (this.socket?.readyState === WebSocket.OPEN) return;

    this.socket = new WebSocket(environment.wsUrl);

    this.socket.onopen = () => {
      this.connected.set(true);
      this.connectionError.set('');
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as WsMessage;
        this.handleMessage(data);
        this.notifications.update((list) => [data, ...list].slice(0, 20));
      } catch {
        // ignore malformed messages
      }
    };

    this.socket.onclose = () => {
      this.connected.set(false);
      this.connectionError.set('Gateway offline — inicie: cd gateway-fastapi && python run.py');
      this.scheduleReconnect();
    };

    this.socket.onerror = () => {
      this.connectionError.set('Falha ao conectar em ws://localhost:5000/ws');
      this.socket?.close();
    };
  }

  private handleMessage(data: WsMessage): void {
    switch (data.type) {
      case 'batalha_concluida':
      case 'batalha_pvp':
        if (data.batalha) {
          this.lastBattle.set(data.batalha);
          this.pvpResultado.set(data.batalha);
        }
        break;
      case 'sala_criada':
        if (data.codigo) {
          this.pvpCodigo.set(data.codigo);
          this.pvpJogadores.set(data.jogadores ?? 1);
          this.pvpInfo.set(`Sala criada! Compartilhe o código: ${data.codigo}`);
        }
        break;
      case 'sala_entrou':
      case 'sala_atualizada':
        if (data.codigo) this.pvpCodigo.set(data.codigo);
        if (data.jogadores) this.pvpJogadores.set(data.jogadores);
        if (data.jogadores === 2) {
          this.pvpInfo.set('Oponente conectado! Escolha seu Pokémon e clique em Pronto.');
        }
        break;
      case 'jogador_pronto':
        if (data.prontos !== undefined) this.pvpProntos.set(data.prontos);
        break;
      case 'oponente_saiu':
        this.pvpJogadores.set(data.jogadores ?? 1);
        this.pvpProntos.set(0);
        this.pvpInfo.set('Oponente saiu da sala. Aguardando novo jogador...');
        break;
      case 'erro':
        this.pvpErro.set(data.message ?? 'Erro na partida PvP');
        break;
      case 'ok':
        if (data.message) this.pvpInfo.set(data.message);
        break;
    }
  }

  send(text: string): void {
    if (this.socket?.readyState === WebSocket.OPEN && text.trim()) {
      this.socket.send(text.trim());
    }
  }

  sendAction(action: Record<string, unknown>): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(action));
    }
  }

  criarSala(): void {
    this.resetPvp();
    this.sendAction({ action: 'criar_sala' });
  }

  entrarSala(codigo: string): void {
    this.resetPvp();
    this.sendAction({ action: 'entrar_sala', codigo });
  }

  escolherPokemon(id: number): void {
    this.sendAction({ action: 'escolher_pokemon', pokemon_id: id });
  }

  marcarPronto(): void {
    this.sendAction({ action: 'pronto' });
  }

  sairSala(): void {
    this.sendAction({ action: 'sair_sala' });
    this.resetPvp();
  }

  resetPvp(): void {
    this.pvpCodigo.set('');
    this.pvpJogadores.set(0);
    this.pvpProntos.set(0);
    this.pvpResultado.set(null);
    this.pvpErro.set('');
    this.pvpInfo.set('');
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 3000);
  }

  ngOnDestroy(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.socket?.close();
  }
}
