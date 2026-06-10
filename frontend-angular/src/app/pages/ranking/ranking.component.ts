import { Component, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Pokemon } from '../../models/pokemon.model';
import { Batalha } from '../../models/pokemon.model';

@Component({
  selector: 'app-ranking',
  standalone: true,
  imports: [],
  template: `
    <section class="page">
      <header>
        <h1>Ranking & Histórico</h1>
        <p>Classificação por vitórias e registro de batalhas</p>
      </header>

      @if (loading()) {
        <p class="status">Carregando...</p>
      } @else {
        <div class="panels">
          <div class="panel">
            <h2>🏆 Ranking</h2>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th></th>
                  <th>Pokémon</th>
                  <th>Tipo</th>
                  <th>V</th>
                  <th>D</th>
                </tr>
              </thead>
              <tbody>
                @for (p of ranking(); track p.id; let i = $index) {
                  <tr [class.top3]="i < 3">
                    <td>{{ i + 1 }}</td>
                    <td><img [src]="api.spriteUrl(p.id)" [alt]="p.nome" /></td>
                    <td>{{ p.nome }}</td>
                    <td><span class="tipo">{{ p.tipo }}</span></td>
                    <td class="win">{{ p.vitorias }}</td>
                    <td class="loss">{{ p.derrotas }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="panel">
            <h2>📜 Histórico</h2>
            @if (historico().length === 0) {
              <p class="empty">Nenhuma batalha registrada ainda.</p>
            } @else {
              <ul>
                @for (b of historico(); track b.id) {
                  <li>
                    <strong>Batalha #{{ b.id }}</strong>
                    <span>{{ b.detalhes }}</span>
                    <small>{{ b.data }}</small>
                  </li>
                }
              </ul>
            }
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    .page { max-width: 1100px; margin: 0 auto; }
    header h1 { color: #ffcb05; margin: 0; }
    header p { color: #9aa3d0; margin-bottom: 1.5rem; }
    .panels { display: grid; gap: 1.5rem; }
    @media (min-width: 900px) { .panels { grid-template-columns: 1fr 1fr; } }
    .panel {
      background: #1a1f3a;
      border: 2px solid #2d3561;
      border-radius: 16px;
      padding: 1.25rem;
    }
    h2 { color: #fff; margin: 0 0 1rem; font-size: 1.1rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0.5rem; text-align: left; color: #b8c0e8; font-size: 0.85rem; }
    th { color: #8b93c7; border-bottom: 1px solid #2d3561; }
    tr.top3 { background: rgba(255, 203, 5, 0.08); }
    img { width: 40px; height: 40px; image-rendering: pixelated; }
    .tipo {
      background: #3d5afe;
      padding: 0.1rem 0.4rem;
      border-radius: 4px;
      font-size: 0.7rem;
      color: #fff;
    }
    .win { color: #4caf50; font-weight: 700; }
    .loss { color: #ef5350; }
    ul { list-style: none; padding: 0; margin: 0; }
    li {
      padding: 0.75rem 0;
      border-bottom: 1px solid #2d3561;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    li strong { color: #ffcb05; }
    li span { color: #fff; font-size: 0.9rem; }
    li small { color: #8b93c7; font-size: 0.75rem; }
    .empty, .status { color: #9aa3d0; text-align: center; padding: 1rem; }
  `,
})
export class RankingComponent implements OnInit {
  protected readonly api = inject(ApiService);

  readonly ranking = signal<Pokemon[]>([]);
  readonly historico = signal<Batalha[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.api.consultarRanking().subscribe({
      next: (data) => this.ranking.set(data),
    });
    this.api.consultarHistorico().subscribe({
      next: (data) => {
        this.historico.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
