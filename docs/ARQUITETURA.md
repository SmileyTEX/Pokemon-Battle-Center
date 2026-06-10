# Arquitetura — Pokémon Battle Center

## Visão Geral

Sistema distribuído em 4 camadas principais, seguindo o padrão **Gateway** para desacoplar o frontend do protocolo SOAP.

```mermaid
C4Context
    title Contexto do Sistema

    Person(usuario, "Usuário", "Treinador Pokémon")
    System(frontend, "Frontend Angular", "Interface Pokédex")
    System(gateway, "Gateway FastAPI", "REST + WebSocket")
    System(soapClient, "Cliente SOAP Java", "JAX-WS")
    System(soapServer, "Servidor SOAP Spyne", "Lógica de negócio")

    Rel(usuario, frontend, "Usa")
    Rel(frontend, gateway, "HTTP / WebSocket")
    Rel(gateway, soapClient, "Subprocess / CLI")
    Rel(soapClient, soapServer, "SOAP 1.1")
    Rel(gateway, soapClient, "subprocess JAR")
```

## Camadas

### 1. Frontend (Angular 21)

- **Responsabilidade:** Interface do usuário
- **Tecnologias:** Angular 21, TypeScript, Signals, Standalone Components
- **Telas:** Pokédex, Arena de Batalha, Ranking & Histórico
- **Integrações:**
  - HTTP → Gateway REST API
  - WebSocket → Notificações em tempo real
  - PokeAPI Sprites → Imagens dos Pokémon

### 2. Gateway (FastAPI)

- **Responsabilidade:** Ponto único de entrada, tradução REST ↔ SOAP
- **Tecnologias:** FastAPI, Uvicorn, WebSocket
- **Funções:**
  - Expor endpoints REST para o Angular
  - Delegar chamadas SOAP ao cliente Java (JAR)
  - Gerenciar conexões WebSocket
  - Broadcast de eventos de batalha

### 3. Cliente SOAP (Java JAX-WS)

- **Responsabilidade:** Consumir WSDL e expor operações tipadas
- **Tecnologias:** Java 17, JAX-WS, Gson
- **Padrão:** CLI bridge JSON para integração com o gateway

### 4. Servidor SOAP (Python Spyne)

- **Responsabilidade:** Lógica de negócio e persistência em memória
- **Tecnologias:** Spyne, Werkzeug, lxml
- **Funções:**
  - Gerar WSDL automaticamente
  - Implementar operações do domínio
  - Tratamento básico de erros (Fault SOAP)

## Diagrama de Componentes

```mermaid
graph LR
    subgraph "frontend-angular"
        PC[PokedexComponent]
        BC[BatalhaComponent]
        RC[RankingComponent]
        AS[ApiService]
        WS[WebsocketService]
    end

    subgraph "gateway-fastapi"
        API[REST Routes]
        WM[ConnectionManager]
        SC[PokemonSoapClient]
    end

    subgraph "soap-server-spyne"
        SVC[PokemonBattleService]
        REPO[PokemonRepository]
    end

    PC --> AS
    BC --> AS
    RC --> AS
    BC --> WS
    AS --> API
    WS --> WM
    API --> SC
    SC --> SVC
    SVC --> REPO
```

## Portas e Protocolos

| Serviço | Porta | Protocolo |
|---------|-------|-----------|
| Servidor SOAP | 8000 | HTTP/SOAP 1.1 |
| Gateway | 5000 | HTTP REST + WS |
| Frontend | 4200 | HTTP |

## Decisões Arquiteturais

1. **Gateway como anti-corruption layer** — O Angular não conhece SOAP; consome apenas REST/JSON.
2. **WebSocket no Gateway** — Notificações push sem polling; broadcast para todos os clientes.
3. **Dados em memória** — Simplicidade acadêmica; sem banco de dados.
4. **Cliente Java obrigatório** — Garante interoperabilidade SOAP entre linguagens distintas (requisito acadêmico).
