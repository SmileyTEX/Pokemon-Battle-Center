from dataclasses import dataclass, field, asdict
from typing import List, Optional
import random
from datetime import datetime


@dataclass
class Pokemon:
    id: int
    nome: str
    tipo: str
    hp: int
    ataque: int
    defesa: int
    vitorias: int = 0
    derrotas: int = 0


@dataclass
class Batalha:
    id: int
    pokemon1_id: int
    pokemon2_id: int
    vencedor_id: int
    perdedor_id: int
    data: str
    detalhes: str


class PokemonRepository:
  """Repositório em memória para Pokémon e histórico de batalhas."""

  def __init__(self):
    self._pokemons: dict[int, Pokemon] = {}
    self._batalhas: List[Batalha] = []
    self._next_batalha_id = 1
    self._seed_data()

  def _seed_data(self):
    seed = [
      Pokemon(1, "Bulbasaur", "Grass", 45, 49, 49),
      Pokemon(4, "Charmander", "Fire", 39, 52, 43),
      Pokemon(7, "Squirtle", "Water", 44, 48, 65),
      Pokemon(25, "Pikachu", "Electric", 35, 55, 40),
      Pokemon(6, "Charizard", "Fire", 78, 84, 78),
      Pokemon(9, "Blastoise", "Water", 79, 83, 100),
      Pokemon(3, "Venusaur", "Grass", 80, 82, 83),
      Pokemon(94, "Gengar", "Ghost", 60, 65, 60),
      Pokemon(130, "Gyarados", "Water", 95, 125, 79),
      Pokemon(150, "Mewtwo", "Psychic", 106, 110, 90),
    ]
    for p in seed:
      self._pokemons[p.id] = p

  def listar_todos(self) -> List[Pokemon]:
    return list(self._pokemons.values())

  def buscar_por_id(self, pokemon_id: int) -> Optional[Pokemon]:
    return self._pokemons.get(pokemon_id)

  def buscar_por_nome(self, nome: str) -> List[Pokemon]:
    nome_lower = nome.lower()
    return [p for p in self._pokemons.values() if nome_lower in p.nome.lower()]

  def ranking(self) -> List[Pokemon]:
    return sorted(
      self._pokemons.values(),
      key=lambda p: (p.vitorias, p.ataque + p.defesa + p.hp),
      reverse=True,
    )

  def historico(self) -> List[Batalha]:
    return list(reversed(self._batalhas))

  def simular_batalha(self, id1: int, id2: int) -> Batalha:
    p1 = self.buscar_por_id(id1)
    p2 = self.buscar_por_id(id2)

    if not p1:
      raise ValueError(f"Pokémon com id {id1} não encontrado.")
    if not p2:
      raise ValueError(f"Pokémon com id {id2} não encontrado.")
    if id1 == id2:
      raise ValueError("Um Pokémon não pode batalhar contra si mesmo.")

    score1 = p1.ataque * 1.2 + p1.defesa * 0.8 + p1.hp * 0.5 + random.randint(0, 20)
    score2 = p2.ataque * 1.2 + p2.defesa * 0.8 + p2.hp * 0.5 + random.randint(0, 20)

    if score1 >= score2:
      vencedor, perdedor = p1, p2
    else:
      vencedor, perdedor = p2, p1

    vencedor.vitorias += 1
    perdedor.derrotas += 1

    detalhes = (
      f"{p1.nome} (score {score1:.1f}) vs {p2.nome} (score {score2:.1f}) — "
      f"Vencedor: {vencedor.nome}"
    )

    batalha = Batalha(
      id=self._next_batalha_id,
      pokemon1_id=p1.id,
      pokemon2_id=p2.id,
      vencedor_id=vencedor.id,
      perdedor_id=perdedor.id,
      data=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
      detalhes=detalhes,
    )
    self._next_batalha_id += 1
    self._batalhas.append(batalha)
    return batalha


repo = PokemonRepository()
