import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PokemonCardComponent } from '../../components/pokemon-card/pokemon-card.component';
import { Pokemon } from '../../models/pokemon.model';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-pokedex',
  standalone: true,
  imports: [FormsModule, PokemonCardComponent],
  template: `
    <section class="page">
      <header>
        <h1>Pokédex</h1>
        <p>Consulte Pokémon disponíveis no Battle Center</p>
      </header>

      <div class="search-bar">
        <input
          type="text"
          placeholder="Buscar por nome..."
          [ngModel]="busca()"
          (ngModelChange)="busca.set($event)"
          (keyup.enter)="pesquisar()"
        />
        <button type="button" (click)="pesquisar()">Buscar</button>
        <button type="button" class="secondary" (click)="carregarTodos()">Todos</button>
      </div>

      @if (loading()) {
        <p class="status">Carregando...</p>
      } @else if (erro()) {
        <p class="status error">{{ erro() }}</p>
      } @else {
        <div class="grid">
          @for (p of pokemons(); track p.id) {
            <app-pokemon-card [pokemon]="p" />
          }
        </div>
      }
    </section>
  `,
  styles: `
    .page { max-width: 1100px; margin: 0 auto; }
    header h1 { color: #ffcb05; margin: 0; font-size: 2rem; }
    header p { color: #9aa3d0; margin: 0.5rem 0 1.5rem; }
    .search-bar {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    input {
      flex: 1;
      min-width: 200px;
      padding: 0.75rem 1rem;
      border-radius: 12px;
      border: 2px solid #2d3561;
      background: #0f1225;
      color: #fff;
      font-size: 1rem;
    }
    button {
      padding: 0.75rem 1.25rem;
      border-radius: 12px;
      border: none;
      background: #ffcb05;
      color: #1a1a2e;
      font-weight: 700;
      cursor: pointer;
    }
    button.secondary { background: #2d3561; color: #fff; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1rem;
    }
    .status { color: #9aa3d0; text-align: center; padding: 2rem; }
    .error { color: #ef5350; }
  `,
})
export class PokedexComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly pokemons = signal<Pokemon[]>([]);
  readonly busca = signal('');
  readonly loading = signal(false);
  readonly erro = signal('');

  ngOnInit(): void {
    this.carregarTodos();
  }

  carregarTodos(): void {
    this.loading.set(true);
    this.erro.set('');
    this.api.listarPokemons().subscribe({
      next: (data) => {
        this.pokemons.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        const msg = err.error?.detail || err.message || 'Erro desconhecido';
        this.erro.set(`Falha ao carregar Pokémon: ${msg}`);
        this.loading.set(false);
      },
    });
  }

  pesquisar(): void {
    const termo = this.busca().trim();
    if (!termo) {
      this.carregarTodos();
      return;
    }
    this.loading.set(true);
    this.erro.set('');
    this.api.buscarPorNome(termo).subscribe({
      next: (data) => {
        this.pokemons.set(data);
        this.loading.set(false);
        if (data.length === 0) this.erro.set('Nenhum Pokémon encontrado.');
      },
      error: (err) => {
        const msg = err.error?.detail || err.message || 'Erro na busca';
        this.erro.set(msg);
        this.loading.set(false);
      },
    });
  }
}
