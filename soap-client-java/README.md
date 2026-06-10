# Cliente SOAP Java

Consumidor SOAP do servidor Python (Spyne). **Linguagem distinta do servidor** — requisito acadêmico.

## Pré-requisitos

- JDK 17+
- Maven 3.8+
- Servidor SOAP ativo em `http://localhost:8000`

## Compilar

```powershell
mvn package
```

Gera: `target/pokemon-soap-client-1.0.0.jar`

## Testar standalone (sem gateway)

```powershell
java -cp target/pokemon-soap-client-1.0.0.jar br.edu.tads.pokemon.ClienteMain
```

## Testar via CLI bridge (como o gateway usa)

```powershell
java -jar target/pokemon-soap-client-1.0.0.jar "{\"operation\":\"consultarPokemon\",\"params\":{\"pokemon_id\":25}}"
```

## Operações disponíveis

| Operação | Parâmetros |
|----------|------------|
| `consultarPokemon` | `pokemon_id` |
| `listarPokemons` | — |
| `consultarPokemonPorNome` | `nome` |
| `simularBatalha` | `pokemon1_id`, `pokemon2_id` |
| `consultarRanking` | — |
| `consultarHistoricoBatalhas` | — |

## Implementação SOAP

O cliente monta manualmente o **Envelope SOAP 1.1** com namespaces (`soapenv:Envelope`, `soapenv:Body`, `tns:`), sem abstração total do protocolo — adequado à atividade acadêmica.
