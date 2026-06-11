import { DecimalPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Pokemon } from '../../models/pokemon.model';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-pokemon-card',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <article class="card" [class.selected]="selected()">
      <img [src]="api.spriteUrl(pokemon().id)" [alt]="pokemon().nome" loading="lazy" />
      <div class="info">
        <span class="id">#{{ pokemon().id | number: '3.0-0' }}</span>
        <h3>{{ pokemon().nome }}</h3>
        <span class="tipo" [attr.data-tipo]="pokemon().tipo">{{ pokemon().tipo }}</span>
        <div class="stats">
          <span>HP {{ pokemon().hp }}</span>
          <span>ATK {{ pokemon().ataque }}</span>
          <span>DEF {{ pokemon().defesa }}</span>
        </div>
        <div class="record">
          <span class="win">{{ pokemon().vitorias }}V</span>
          <span class="loss">{{ pokemon().derrotas }}D</span>
        </div>
      </div>
    </article>
  `,
  styles: `
    .card {
      background: linear-gradient(145deg, #1a1f3a, #0f1225);
      border: 2px solid #2d3561;
      border-radius: 16px;
      padding: 1rem;
      display: flex;
      gap: 1rem;
      transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
      cursor: pointer;
    }
    .card:hover,
    .card.selected {
      transform: translateY(-4px);
      border-color: #ffcb05;
      box-shadow: 0 8px 24px rgba(255, 203, 5, 0.2);
    }
    img {
      width: 96px;
      height: 96px;
      image-rendering: pixelated;
      filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4));
    }
    .info { flex: 1; }
    .id { color: #8b93c7; font-size: 0.75rem; }
    h3 { margin: 0.25rem 0; color: #fff; font-size: 1.1rem; }
    .tipo {
      display: inline-block;
      padding: 0.15rem 0.6rem;
      border-radius: 999px;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      background: #3d5afe;
      color: #fff;
    }
    .stats {
      display: flex;
      gap: 0.75rem;
      margin-top: 0.5rem;
      font-size: 0.8rem;
      color: #b8c0e8;
    }
    .record {
      margin-top: 0.5rem;
      display: flex;
      gap: 0.5rem;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .win { color: #4caf50; }
    .loss { color: #ef5350; }
  `,
})
export class PokemonCardComponent {
  pokemon = input.required<Pokemon>();
  selected = input(false);
  protected readonly api = inject(ApiService);
}
