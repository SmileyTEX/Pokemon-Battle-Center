from spyne import Application, rpc, ServiceBase, Integer, Unicode, Array, ComplexModel
from spyne.protocol.soap import Soap11
from spyne.server.wsgi import WsgiApplication

from domain.models import repo, Pokemon, Batalha


class PokemonType(ComplexModel):
  __namespace__ = "pokemon.battle.center"

  id = Integer
  nome = Unicode
  tipo = Unicode
  hp = Integer
  ataque = Integer
  defesa = Integer
  vitorias = Integer
  derrotas = Integer


class BatalhaType(ComplexModel):
  __namespace__ = "pokemon.battle.center"

  id = Integer
  pokemon1_id = Integer
  pokemon2_id = Integer
  vencedor_id = Integer
  perdedor_id = Integer
  data = Unicode
  detalhes = Unicode


def _to_pokemon_type(p: Pokemon) -> PokemonType:
  pt = PokemonType()
  pt.id = p.id
  pt.nome = p.nome
  pt.tipo = p.tipo
  pt.hp = p.hp
  pt.ataque = p.ataque
  pt.defesa = p.defesa
  pt.vitorias = p.vitorias
  pt.derrotas = p.derrotas
  return pt


def _to_batalha_type(b: Batalha) -> BatalhaType:
  bt = BatalhaType()
  bt.id = b.id
  bt.pokemon1_id = b.pokemon1_id
  bt.pokemon2_id = b.pokemon2_id
  bt.vencedor_id = b.vencedor_id
  bt.perdedor_id = b.perdedor_id
  bt.data = b.data
  bt.detalhes = b.detalhes
  return bt


class PokemonBattleService(ServiceBase):
  @rpc(Integer, _returns=PokemonType)
  def consultarPokemon(ctx, pokemon_id):
    p = repo.buscar_por_id(pokemon_id)
    if not p:
      raise Exception(f"Pokémon com id {pokemon_id} não encontrado.")
    return _to_pokemon_type(p)

  @rpc(Unicode, _returns=Array(PokemonType))
  def consultarPokemonPorNome(ctx, nome):
    pokemons = repo.buscar_por_nome(nome)
    return [_to_pokemon_type(p) for p in pokemons]

  @rpc(_returns=Array(PokemonType))
  def listarPokemons(ctx):
    return [_to_pokemon_type(p) for p in repo.listar_todos()]

  @rpc(Integer, Integer, _returns=BatalhaType)
  def simularBatalha(ctx, pokemon1_id, pokemon2_id):
    try:
      batalha = repo.simular_batalha(pokemon1_id, pokemon2_id)
      return _to_batalha_type(batalha)
    except ValueError as e:
      raise Exception(str(e))

  @rpc(_returns=Array(PokemonType))
  def consultarRanking(ctx):
    return [_to_pokemon_type(p) for p in repo.ranking()]

  @rpc(_returns=Array(BatalhaType))
  def consultarHistoricoBatalhas(ctx):
    return [_to_batalha_type(b) for b in repo.historico()]


application = Application(
  [PokemonBattleService],
  tns="pokemon.battle.center",
  in_protocol=Soap11(validator="lxml"),
  out_protocol=Soap11(),
)

wsgi_app = WsgiApplication(application)
