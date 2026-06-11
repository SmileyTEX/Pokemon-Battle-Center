import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PokemonCardComponent } from '../../components/pokemon-card/pokemon-card.component';
import { Pokemon } from '../../models/pokemon.model';
import { ApiService } from '../../services/api.service';
import { WebsocketService } from '../../services/websocket.service';

@Component({
  selector: 'app-pvp',
  standalone: true,
  imports: [FormsModule, PokemonCardComponent],
  template: `
    <section class="page">
      <header>
        <h1>Batalha PvP</h1>
        <p>Dois jogadores na mesma sala — escolham Pokémon e disputem em tempo real</p>
      </header>

      <div class="lobby">
        <button type="button" class="primary" (click)="ws.criarSala()">Criar sala</button>
        <div class="join">
          <input
            placeholder="Código da sala (ex: ABC123)"
            [ngModel]="codigoEntrada()"
            (ngModelChange)="codigoEntrada.set($event)"
          />
          <button type="button" (click)="entrar()">Entrar</button>
        </div>
      </div>

      @if (ws.pvpCodigo()) {
        <div class="sala-info">
          <span class="codigo">Sala: <strong>{{ ws.pvpCodigo() }}</strong></span>
          <span>Jogadores: {{ ws.pvpJogadores() }}/2</span>
          <span>Prontos: {{ ws.pvpProntos() }}/2</span>
          <button type="button" class="link" (click)="ws.sairSala()">Sair da sala</button>
        </div>
      }

      @if (ws.pvpInfo()) {
        <p class="info">{{ ws.pvpInfo() }}</p>
      }
      @if (ws.pvpErro()) {
        <p class="erro">{{ ws.pvpErro() }}</p>
      }

      @if (ws.pvpJogadores() >= 1 && pokemons().length) {
        <div class="picker">
          <h3>Escolha seu Pokémon</h3>
          <div class="grid">
            @for (p of pokemons(); track p.id) {
              <app-pokemon-card
                [pokemon]="p"
                [selected]="selecionado()?.id === p.id"
                (click)="escolher(p)"
              />
            }
          </div>
          @if (selecionado(); as sel) {
            <p class="selecionado">Seu Pokémon: <strong>{{ sel.nome }}</strong></p>
          }
          <button
            type="button"
            class="primary ready"
            [disabled]="!selecionado() || ws.pvpJogadores() < 2"
            (click)="ws.marcarPronto()"
          >
            Estou pronto!
          </button>
        </div>
      }

      @if (ws.pvpResultado(); as r) {
        <div class="resultado">
          <h3>Resultado da partida PvP</h3>
          <p>{{ r.detalhes }}</p>
          <p class="data">{{ r.data }}</p>
        </div>
      }

      <div class="como-funciona">
        <h4>Como jogar</h4>
        <ol>
          <li>Jogador 1 clica em <strong>Criar sala</strong> e envia o código ao amigo</li>
          <li>Jogador 2 clica em <strong>Entrar</strong> com o mesmo código</li>
          <li>Ambos escolhem um Pokémon e clicam em <strong>Estou pronto!</strong></li>
          <li>O servidor calcula o vencedor e os dois veem o resultado na hora</li>
        </ol>
      </div>
    </section>
  `,
  styles: `
    .page { max-width: 1100px; margin: 0 auto; }
    header h1 { color: #ffcb05; margin: 0; }
    header p { color: #9aa3d0; margin-bottom: 1.5rem; }
    .lobby {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }
    .join { display: flex; gap: 0.5rem; flex: 1; min-width: 260px; }
    input {
      flex: 1;
      padding: 0.75rem;
      border-radius: 10px;
      border: 2px solid #2d3561;
      background: #0f1225;
      color: #fff;
    }
    button {
      padding: 0.75rem 1.25rem;
      border: none;
      border-radius: 10px;
      background: #2d3561;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
    button.primary { background: #ffcb05; color: #1a1a2e; }
    button.ready { margin-top: 1rem; font-size: 1.1rem; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    button.link { background: transparent; color: #ef5350; padding: 0; }
    .sala-info {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
      align-items: center;
      background: #1a1f3a;
      border: 2px solid #3d5afe;
      border-radius: 12px;
      padding: 1rem;
      margin-bottom: 1rem;
    }
    .codigo strong { color: #ffcb05; font-size: 1.2rem; letter-spacing: 2px; }
    .info { color: #4caf50; }
    .erro { color: #ef5350; }
    .picker h3 { color: #fff; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 0.75rem;
      max-height: 420px;
      overflow-y: auto;
    }
    .selecionado { color: #ffcb05; }
    .resultado {
      margin-top: 1.5rem;
      padding: 1.25rem;
      border: 2px solid #4caf50;
      border-radius: 12px;
      background: #1a1f3a;
    }
    .resultado h3 { color: #4caf50; margin: 0 0 0.5rem; }
    .data { color: #8b93c7; font-size: 0.85rem; }
    .como-funciona {
      margin-top: 2rem;
      padding: 1rem;
      background: #12162a;
      border-radius: 12px;
      color: #9aa3d0;
      font-size: 0.9rem;
    }
    .como-funciona h4 { color: #fff; margin: 0 0 0.5rem; }
    ol { margin: 0; padding-left: 1.25rem; }
    li { margin: 0.35rem 0; }
  `,
})
export class PvpComponent implements OnInit {
  protected readonly ws = inject(WebsocketService);
  private readonly api = inject(ApiService);

  readonly pokemons = signal<Pokemon[]>([]);
  readonly selecionado = signal<Pokemon | null>(null);
  readonly codigoEntrada = signal('');

  ngOnInit(): void {
    if (!this.ws.connected()) this.ws.connect();
    this.api.listarPokemons().subscribe({
      next: (data) => this.pokemons.set(data),
    });
  }

  entrar(): void {
    const codigo = this.codigoEntrada().trim();
    if (codigo) this.ws.entrarSala(codigo);
  }

  escolher(p: Pokemon): void {
    this.selecionado.set(p);
    this.ws.escolherPokemon(p.id);
  }
}
