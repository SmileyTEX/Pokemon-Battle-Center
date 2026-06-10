# Pokémon Battle Center

Projeto acadêmico de arquitetura distribuída com **SOAP**, **API Gateway** e **WebSocket**.

Permite consultar Pokémon, simular batalhas e notificar todos os usuários conectados em tempo real quando uma batalha for concluída.

## Estrutura do Projeto

```
pokemon-battle-center/
├── frontend-angular/     # Angular 21 — interface Pokédex
├── gateway-fastapi/      # FastAPI — REST + WebSocket
├── soap-server-spyne/    # Spyne — servidor SOAP (WSDL)
├── soap-client-java/     # JAX-WS — cliente SOAP Java
├── docs/                 # Documentação acadêmica
└── scripts/              # Scripts de inicialização
```

## Arquitetura

```mermaid
graph TB
    subgraph Frontend
        A[Angular 21<br/>Pokédex / Batalha / Ranking]
    end

    subgraph Gateway
        B[FastAPI Gateway<br/>REST + WebSocket]
    end

    subgraph SOAP
        C[Cliente SOAP Java<br/>JAX-WS]
        D[Servidor SOAP Spyne<br/>WSDL + Operações]
    end

    A -->|HTTP REST| B
    A -->|WebSocket /ws| B
    B -->|subprocess JAR| C
    C -->|SOAP 1.1 XML| D
```

> **O gateway usa exclusivamente o cliente Java** para consumir SOAP. Compile o JAR antes de iniciar o gateway.

## Fluxo de Comunicação

```mermaid
sequenceDiagram
    participant U as Usuário
    participant FE as Angular
    participant GW as FastAPI Gateway
    participant SC as Cliente SOAP
    participant SS as Servidor SOAP

    U->>FE: Seleciona Pokémon e inicia batalha
    FE->>GW: POST /api/batalhas
    GW->>SC: simularBatalha(id1, id2)
    SC->>SS: SOAP Request
    SS->>SS: Calcula vencedor, atualiza ranking
    SS-->>SC: SOAP Response (Batalha)
    SC-->>GW: Resultado JSON
    GW-->>FE: HTTP 200 + Batalha
    GW->>FE: WebSocket broadcast (todos os clientes)
    FE-->>U: Notificação em tempo real
```

## Pré-requisitos

| Tecnologia | Versão |
|------------|--------|
| Node.js    | 20+    |
| Python     | 3.10+  |
| **Java JDK**   | **17+** (cliente SOAP — obrigatório) |
| **Maven**      | **3.8+** (compilar cliente — obrigatório) |

## Como Executar

Abra **4 passos** na ordem:

### 0. Compilar Cliente Java (obrigatório)

```powershell
cd soap-client-java
mvn package
```

Ou: `.\scripts\build-java-client.ps1`

### 1. Servidor SOAP (porta 8000)

```powershell
cd soap-server-spyne
pip install -r requirements.txt
python main.py
```

WSDL: http://localhost:8000/?wsdl

### 2. Gateway FastAPI (porta 5000)

```powershell
cd gateway-fastapi
pip install -r requirements.txt
python run.py
```

API: http://localhost:5000/docs

### 3. Frontend Angular (porta 4200)

```powershell
cd frontend-angular
npm install
npm start
```

Acesse: http://localhost:4200

### Testar cliente Java standalone

```powershell
cd soap-client-java
java -cp target/pokemon-soap-client-1.0.0.jar br.edu.tads.pokemon.ClienteMain
```

## Endpoints REST (Gateway)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/pokemons` | Lista todos os Pokémon |
| GET | `/api/pokemons/{id}` | Consulta por ID |
| GET | `/api/pokemons/busca/{nome}` | Busca por nome |
| POST | `/api/batalhas` | Simula batalha |
| GET | `/api/ranking` | Ranking por vitórias |
| GET | `/api/historico` | Histórico de batalhas |
| WS | `/ws` | WebSocket para notificações |

## Operações SOAP

| Operação | Parâmetros | Retorno |
|----------|------------|---------|
| `consultarPokemon` | pokemon_id | Pokemon |
| `listarPokemons` | — | Lista de Pokemon |
| `consultarPokemonPorNome` | nome | Lista de Pokemon |
| `simularBatalha` | pokemon1_id, pokemon2_id | Batalha |
| `consultarRanking` | — | Lista de Pokemon |
| `consultarHistoricoBatalhas` | — | Lista de Batalha |

## Documentação Acadêmica

- [Arquitetura detalhada](docs/ARQUITETURA.md)
- [Casos de uso](docs/CASOS_DE_USO.md)
- [Entidades do domínio](docs/ENTIDADES.md)
- [Fluxo de comunicação](docs/FLUXO_COMUNICACAO.md)
- [Plano de implementação](docs/PLANO_IMPLEMENTACAO.md)
- [Conformidade acadêmica](docs/CONFORMIDADE_ACADEMICA.md)
- [Testes SoapUI](docs/SOAPUI.md)

## Licença

Projeto acadêmico — TADS.
