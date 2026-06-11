import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { PokemonCardComponent } from '../../components/pokemon-card/pokemon-card.component';
import { Batalha, Pokemon } from '../../models/pokemon.model';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-batalha',
  standalone: true,
  imports: [PokemonCardComponent],
  template: `
    <section class="page">
      <header>
        <h1>Arena de Batalha</h1>
        <p>Selecione dois Pokémon e simule uma batalha</p>
      </header>

      @if (loading()) {
        <p class="status">Carregando...</p>
      } @else {
        <div class="arena">
          <div class="slot" (click)="selecionar(1)">
            @if (pokemon1(); as p1) {
              <app-pokemon-card [pokemon]="p1" [selected]="true" />
            } @else {
              <div class="placeholder">Pokémon 1</div>
            }
          </div>

          <div class="vs">VS</div>

          <div class="slot" (click)="selecionar(2)">
            @if (pokemon2(); as p2) {
              <app-pokemon-card [pokemon]="p2" [selected]="true" />
            } @else {
              <div class="placeholder">Pokémon 2</div>
            }
          </div>
        </div>

        <div class="picker">
          <h3>Escolha {{ slotAtivo() === 1 ? 'Pokémon 1' : 'Pokémon 2' }}</h3>
          <div class="grid">
            @for (p of pokemons(); track p.id) {
              <app-pokemon-card
                [pokemon]="p"
                [selected]="p.id === pokemon1()?.id || p.id === pokemon2()?.id"
                (click)="escolher(p)"
              />
            }
          </div>
        </div>

        <div class="actions">
          <button
            type="button"
            [disabled]="!podeBatalhar() || batalhando()"
            (click)="iniciarBatalha()"
          >
            {{ batalhando() ? 'Batalhando...' : 'Iniciar Batalha!' }}
          </button>
        </div>

        @if (resultado(); as r) {
          <div class="resultado">
            <h3>Resultado da Batalha #{{ r.id }}</h3>
            <p>{{ r.detalhes }}</p>
            <p class="data">{{ r.data }}</p>
          </div>
        }

        @if (erro()) {
          <p class="error">{{ erro() }}</p>
        }
      }
    </section>
  `,
  styles: `
    .page { max-width: 1100px; margin: 0 auto; }
    header h1 { color: #ffcb05; margin: 0; }
    header p { color: #9aa3d0; }
    .arena {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 1rem;
      align-items: center;
      margin: 1.5rem 0;
    }
    .vs {
      font-size: 2.5rem;
      font-weight: 900;
      color: #ef5350;
      text-shadow: 0 0 20px rgba(239, 83, 80, 0.5);
    }
    .placeholder {
      border: 2px dashed #2d3561;
      border-radius: 16px;
      padding: 3rem;
      text-align: center;
      color: #6b7399;
      min-height: 140px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .picker h3 { color: #fff; margin-bottom: 1rem; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 0.75rem;
      max-height: 400px;
      overflow-y: auto;
    }
    .actions { text-align: center; margin: 2rem 0; }
    button {
      padding: 1rem 2.5rem;
      font-size: 1.1rem;
      font-weight: 800;
      border: none;
      border-radius: 999px;
      background: linear-gradient(135deg, #ffcb05, #ff6b35);
      color: #1a1a2e;
      cursor: pointer;
    }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    .resultado {
      background: #1a1f3a;
      border: 2px solid #4caf50;
      border-radius: 16px;
      padding: 1.5rem;
      margin-top: 1rem;
    }
    .resultado h3 { color: #4caf50; margin: 0 0 0.5rem; }
    .resultado p { color: #fff; margin: 0.25rem 0; }
    .data { color: #8b93c7; font-size: 0.85rem; }
    .error { color: #ef5350; text-align: center; }
    .status { color: #9aa3d0; text-align: center; }
  `,
})
export class BatalhaComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly pokemons = signal<Pokemon[]>([]);
  readonly pokemon1 = signal<Pokemon | null>(null);
  readonly pokemon2 = signal<Pokemon | null>(null);
  readonly slotAtivo = signal<1 | 2>(1);
  readonly resultado = signal<Batalha | null>(null);
  readonly loading = signal(true);
  readonly batalhando = signal(false);
  readonly erro = signal('');

  readonly podeBatalhar = computed(
    () => this.pokemon1() !== null && this.pokemon2() !== null && this.pokemon1()!.id !== this.pokemon2()!.id
  );

  ngOnInit(): void {
    this.api.listarPokemons().subscribe({
      next: (data) => {
        this.pokemons.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.erro.set('Erro ao carregar Pokémon.');
        this.loading.set(false);
      },
    });
  }

  selecionar(slot: 1 | 2): void {
    this.slotAtivo.set(slot);
  }

  escolher(p: Pokemon): void {
    if (this.slotAtivo() === 1) {
      this.pokemon1.set(p);
      if (!this.pokemon2()) this.slotAtivo.set(2);
    } else {
      this.pokemon2.set(p);
    }
    this.erro.set('');
  }

  iniciarBatalha(): void {
    const p1 = this.pokemon1();
    const p2 = this.pokemon2();
    if (!p1 || !p2) return;

    this.batalhando.set(true);
    this.erro.set('');
    this.resultado.set(null);

    this.api.simularBatalha(p1.id, p2.id).subscribe({
      next: (r) => {
        this.resultado.set(r);
        this.batalhando.set(false);
        this.api.listarPokemons().subscribe((data) => this.pokemons.set(data));
      },
      error: (e) => {
        this.erro.set(e.error?.detail || 'Erro ao simular batalha.');
        this.batalhando.set(false);
      },
    });
  }
}
