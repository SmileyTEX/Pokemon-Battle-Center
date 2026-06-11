# Fluxo de Comunicação Completo

## 1. Consulta de Pokémon (GET)

```
Angular                    Gateway                    SOAP Server
   |                          |                            |
   | GET /api/pokemons        |                            |
   |------------------------->|                            |
   |                          | listarPokemons() [SOAP]    |
   |                          |--------------------------->|
   |                          |     Array<PokemonType>     |
   |                          |<---------------------------|
   |   JSON [Pokemon...]      |                            |
   |<-------------------------|                            |
```

## 2. Simulação de Batalha (POST + WebSocket)

```
Angular-A               Gateway               SOAP Server          Angular-B (WS)
   |                       |                       |                    |
   | POST /api/batalhas    |                       |                    |
   |---------------------->|                       |                    |
   |                       | simularBatalha(1,4)   |                    |
   |                       |---------------------->|                    |
   |                       |   atualiza ranking    |                    |
   |                       |<----------------------|                    |
   |  JSON Batalha         |                       |                    |
   |<----------------------|                       |                    |
   |                       | broadcast batalha     |                    |
   |  WS: batalha_concluida|                       |                    |
   |<----------------------|------------------------------------------->|
```

## 3. Ciclo de Vida WebSocket

```mermaid
stateDiagram-v2
    [*] --> Conectando: connect()
    Conectando --> Conectado: onopen
    Conectado --> Recebendo: onmessage
    Recebendo --> Conectado
    Conectado --> Desconectado: onclose / erro
    Desconectado --> Conectando: reconnect (3s)
```

### Eventos registrados no Gateway

| Evento | Ação |
|--------|------|
| Abertura | `connect()` — aceita conexão, envia mensagem de boas-vindas |
| Mensagem | Log + echo de confirmação |
| Encerramento | `disconnect()` — remove da lista de conexões ativas |
| Broadcast | Envia `batalha_concluida` para todos após POST /api/batalhas |

## 4. Formato das Mensagens WebSocket

### Conexão estabelecida
```json
{
  "type": "connection",
  "message": "Conectado ao Pokémon Battle Center"
}
```

### Batalha concluída (broadcast)
```json
{
  "type": "batalha_concluida",
  "batalha": {
    "id": 1,
    "pokemon1_id": 1,
    "pokemon2_id": 4,
    "vencedor_id": 1,
    "perdedor_id": 4,
    "data": "2026-06-10 18:04:28",
    "detalhes": "Bulbasaur (score 133.5) vs Charmander (score 126.3) — Vencedor: Bulbasaur"
  },
  "message": "Bulbasaur (score 133.5) vs Charmander..."
}
```

## 5. Integração com Cliente Java (opcional)

```
Gateway                         Cliente Java                    SOAP Server
   |                                |                               |
   | subprocess: java -jar ...      |                               |
   |------------------------------->|                               |
   |                                | SOAP consultarPokemon(1)      |
   |                                |------------------------------>|
   |                                |<------------------------------|
   |         JSON stdout            |                               |
   |<-------------------------------|                               |
```

Payload de entrada:
```json
{"operation": "consultarPokemon", "params": {"pokemon_id": 1}}
```

## 6. Imagens (PokeAPI)

O frontend monta URLs de sprite localmente:

```
https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{id}.png
```

Não há chamada HTTP adicional — apenas exibição por ID retornado pelo backend.
