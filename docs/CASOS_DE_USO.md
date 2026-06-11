# Casos de Uso — Pokémon Battle Center

## Atores

| Ator | Descrição |
|------|-----------|
| **Usuário** | Treinador que consulta Pokémon e simula batalhas |
| **Sistema** | Componentes distribuídos (Gateway, SOAP, WebSocket) |

## Diagrama de Casos de Uso

```mermaid
graph LR
    U((Usuário))

    UC1[UC01 - Consultar Pokémon]
    UC2[UC02 - Buscar por Nome]
    UC3[UC03 - Simular Batalha]
    UC4[UC04 - Consultar Ranking]
    UC5[UC05 - Ver Histórico]
    UC6[UC06 - Receber Notificação em Tempo Real]

    U --> UC1
    U --> UC2
    U --> UC3
    U --> UC4
    U --> UC5
    U --> UC6

    UC3 -.->|include| UC6
```

---

## UC01 — Consultar Pokémon

| Campo | Valor |
|-------|-------|
| **Ator** | Usuário |
| **Pré-condição** | Servidor SOAP e Gateway ativos |
| **Fluxo principal** | 1. Usuário acessa a Pokédex<br>2. Sistema lista todos os Pokémon<br>3. Usuário visualiza cards com stats e sprite |
| **Pós-condição** | Lista exibida na interface |
| **Fluxo alternativo** | Gateway indisponível → mensagem de erro |

---

## UC02 — Buscar Pokémon por Nome

| Campo | Valor |
|-------|-------|
| **Ator** | Usuário |
| **Pré-condição** | Pokédex carregada |
| **Fluxo principal** | 1. Usuário digita nome no campo de busca<br>2. Sistema chama `consultarPokemonPorNome`<br>3. Resultados filtrados são exibidos |
| **Fluxo alternativo** | Nenhum resultado → mensagem "Nenhum Pokémon encontrado" |

---

## UC03 — Simular Batalha

| Campo | Valor |
|-------|-------|
| **Ator** | Usuário |
| **Pré-condição** | Pelo menos 2 Pokémon cadastrados |
| **Fluxo principal** | 1. Usuário seleciona Pokémon 1 e Pokémon 2<br>2. Clica em "Iniciar Batalha"<br>3. Sistema calcula vencedor por atributos<br>4. Ranking e histórico são atualizados<br>5. Resultado exibido na tela |
| **Pós-condição** | Vitórias/derrotas atualizadas; batalha registrada |
| **Regras** | Pokémon não pode batalhar contra si mesmo |
| **Fluxo alternativo** | IDs inválidos → erro SOAP Fault |

---

## UC04 — Consultar Ranking

| Campo | Valor |
|-------|-------|
| **Ator** | Usuário |
| **Fluxo principal** | 1. Usuário acessa tela de Ranking<br>2. Sistema retorna Pokémon ordenados por vitórias |
| **Critério** | Vitórias DESC, depois soma de stats |

---

## UC05 — Ver Histórico de Batalhas

| Campo | Valor |
|-------|-------|
| **Ator** | Usuário |
| **Fluxo principal** | 1. Usuário acessa Ranking<br>2. Painel de histórico exibe batalhas mais recentes primeiro |

---

## UC06 — Receber Notificação em Tempo Real

| Campo | Valor |
|-------|-------|
| **Ator** | Usuário (todos os conectados) |
| **Pré-condição** | WebSocket conectado |
| **Fluxo principal** | 1. Qualquer usuário conclui uma batalha<br>2. Gateway faz broadcast via WebSocket<br>3. Todos os clientes exibem toast com resultado |
| **Trigger** | `<<include>>` de UC03 |
