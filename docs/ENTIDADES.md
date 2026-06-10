# Entidades do Domínio

## Diagrama de Classes

```mermaid
classDiagram
    class Pokemon {
        +int id
        +String nome
        +String tipo
        +int hp
        +int ataque
        +int defesa
        +int vitorias
        +int derrotas
    }

    class Batalha {
        +int id
        +int pokemon1_id
        +int pokemon2_id
        +int vencedor_id
        +int perdedor_id
        +String data
        +String detalhes
    }

    class PokemonRepository {
        -dict pokemons
        -list batalhas
        +buscar_por_id(id)
        +buscar_por_nome(nome)
        +listar_todos()
        +ranking()
        +historico()
        +simular_batalha(id1, id2)
    }

    PokemonRepository "1" --> "*" Pokemon : armazena
    PokemonRepository "1" --> "*" Batalha : registra
    Batalha --> "2" Pokemon : referencia
```

---

## Pokemon

Representa um Pokémon disponível para consulta e batalha.

| Atributo | Tipo | Descrição |
|----------|------|-----------|
| `id` | int | Identificador único (compatível com PokeAPI) |
| `nome` | string | Nome do Pokémon |
| `tipo` | string | Tipo elemental (Fire, Water, Grass, etc.) |
| `hp` | int | Pontos de vida base |
| `ataque` | int | Poder de ataque |
| `defesa` | int | Poder de defesa |
| `vitorias` | int | Total de vitórias em batalhas |
| `derrotas` | int | Total de derrotas em batalhas |

**Implementações:**
- Python: `soap-server-spyne/domain/models.py`
- Java: `soap-client-java/.../model/Pokemon.java`
- TypeScript: `frontend-angular/src/app/models/pokemon.model.ts`

---

## Batalha

Registro de uma batalha simulada entre dois Pokémon.

| Atributo | Tipo | Descrição |
|----------|------|-----------|
| `id` | int | Identificador sequencial da batalha |
| `pokemon1_id` | int | ID do primeiro combatente |
| `pokemon2_id` | int | ID do segundo combatente |
| `vencedor_id` | int | ID do Pokémon vencedor |
| `perdedor_id` | int | ID do Pokémon perdedor |
| `data` | string | Data/hora da batalha |
| `detalhes` | string | Descrição do resultado e scores |

---

## Regra de Batalha

O score de cada Pokémon é calculado como:

```
score = ataque × 1.2 + defesa × 0.8 + hp × 0.5 + random(0..20)
```

O Pokémon com maior score vence. Em caso de empate, o Pokémon 1 vence.

---

## Dados Iniciais (Seed)

| ID | Nome | Tipo |
|----|------|------|
| 1 | Bulbasaur | Grass |
| 4 | Charmander | Fire |
| 7 | Squirtle | Water |
| 25 | Pikachu | Electric |
| 6 | Charizard | Fire |
| 9 | Blastoise | Water |
| 3 | Venusaur | Grass |
| 94 | Gengar | Ghost |
| 130 | Gyarados | Water |
| 150 | Mewtwo | Psychic |
