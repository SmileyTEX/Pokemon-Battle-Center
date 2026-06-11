import { Routes } from '@angular/router';
import { PokedexComponent } from './pages/pokedex/pokedex.component';
import { BatalhaComponent } from './pages/batalha/batalha.component';
import { PvpComponent } from './pages/pvp/pvp.component';
import { RankingComponent } from './pages/ranking/ranking.component';

export const routes: Routes = [
  { path: '', redirectTo: 'pokedex', pathMatch: 'full' },
  { path: 'pokedex', component: PokedexComponent },
  { path: 'batalha', component: BatalhaComponent },
  { path: 'pvp', component: PvpComponent },
  { path: 'ranking', component: RankingComponent },
];
