import { Injectable, OnDestroy, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Batalha, WsMessage } from '../models/pokemon.model';

@Injectable({ providedIn: 'root' })
export class WebsocketService implements OnDestroy {
  readonly connected = signal(false);
  readonly connectionError = signal('');
  readonly notifications = signal<WsMessage[]>([]);
  readonly lastBattle = signal<Batalha | null>(null);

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
        if (data.type === 'batalha_concluida' && data.batalha) {
          this.lastBattle.set(data.batalha);
        }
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

  send(text: string): void {
    if (this.socket?.readyState === WebSocket.OPEN && text.trim()) {
      this.socket.send(text.trim());
    }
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
