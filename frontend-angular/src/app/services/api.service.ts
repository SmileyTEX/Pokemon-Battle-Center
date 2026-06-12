import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { apiBaseUrl, environment } from '../../environments/environment';
import { Batalha, Pokemon } from '../models/pokemon.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private get base(): string {
    return apiBaseUrl();
  }

  listarPokemons(): Observable<Pokemon[]> {
    return this.http.get<Pokemon[]>(`${this.base}/pokemons`);
  }

  consultarPokemon(id: number): Observable<Pokemon> {
    return this.http.get<Pokemon>(`${this.base}/pokemons/${id}`);
  }

  buscarPorNome(nome: string): Observable<Pokemon[]> {
    return this.http.get<Pokemon[]>(`${this.base}/pokemons/busca/${encodeURIComponent(nome)}`);
  }

  simularBatalha(pokemon1Id: number, pokemon2Id: number): Observable<Batalha> {
    return this.http.post<Batalha>(`${this.base}/batalhas`, {
      pokemon1_id: pokemon1Id,
      pokemon2_id: pokemon2Id,
    });
  }

  consultarRanking(): Observable<Pokemon[]> {
    return this.http.get<Pokemon[]>(`${this.base}/ranking`);
  }

  consultarHistorico(): Observable<Batalha[]> {
    return this.http.get<Batalha[]>(`${this.base}/historico`);
  }

  spriteUrl(id: number): string {
    return `${environment.pokeApiSprites}/${id}.png`;
  }
}
