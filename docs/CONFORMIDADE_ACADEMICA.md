# Conformidade com as Regras Acadêmicas

## Atividade SOAP — Checklist

| Requisito | Status | Evidência no Projeto |
|-----------|--------|----------------------|
| Servidor SOAP | ✅ | `soap-server-spyne/` — Python Spyne |
| Cliente em linguagem **diferente** | ✅ | `soap-client-java/` — Java (consumidor principal) |
| WSDL funcional e acessível | ✅ | `http://localhost:8000/?wsdl` |
| Pelo menos 2 operações | ✅ | 6 operações expostas |
| Envelope, Body e namespaces SOAP | ✅ | Cliente Java monta SOAP 1.1 manualmente (`PokemonSoapClient.sendSoap`) |
| Endpoint local publicado | ✅ | `localhost:8000` |
| WSDL automático | ✅ | Gerado pelo Spyne |
| Chamadas bem-sucedidas | ✅ | Testável via SoapUI, `ClienteMain.java` ou frontend |
| Tratamento de erro | ✅ | SOAP Fault + exceções (Pokémon não encontrado, batalha inválida) |
| Testes no SoapUI | ⚠️ Pendente do aluno | Ver [SOAPUI.md](SOAPUI.md) |
| Exportação documentação SoapUI | ⚠️ Pendente do aluno | Exportar após criar projeto no SoapUI |

### Interoperabilidade (linguagens distintas)

```
┌─────────────────────┐    SOAP/XML     ┌─────────────────────┐
│  Cliente Java       │ ──────────────► │  Servidor Python    │
│  (JAX-WS / HTTP)    │ ◄────────────── │  (Spyne)            │
└─────────────────────┘                 └─────────────────────┘
```

O **Gateway FastAPI** não consome SOAP diretamente — ele delega ao JAR Java (`soap-client-java`), mantendo Java como único consumidor SOAP.

### REST no projeto — é permitido?

Sim, para camadas **acima** do SOAP:
- Angular ↔ Gateway = REST/JSON (camada de apresentação)
- Gateway ↔ Java Client = subprocess JSON (ponte interna)
- Java Client ↔ Spyne = **SOAP/XML** (comunicação principal exigida)

A restrição da atividade proíbe REST como mecanismo **principal entre cliente e servidor SOAP**. No nosso caso, o cliente SOAP é Java e fala XML com o servidor Python.

### Zeep removido

O Zeep (cliente Python) foi **removido** do gateway para não violar a regra de cliente em linguagem distinta.

---

## Atividade WebSocket — Checklist

| Requisito | Status | Evidência |
|-----------|--------|-----------|
| Protocolo `ws://` explícito | ✅ | `environment.wsUrl = 'ws://localhost:5000/ws'` |
| API WebSocket nativa do browser | ✅ | `new WebSocket()` em `websocket.service.ts` |
| Dois+ clientes simultâneos | ✅ | Abrir múltiplas abas do navegador |
| Cliente → Servidor | ✅ | Painel lateral "Enviar mensagem" + echo no servidor |
| Servidor → todos (broadcast) | ✅ | Após batalha, `ConnectionManager.broadcast()` |
| Exibição visual das mensagens | ✅ | Painel WebSocket + toast de batalha |
| Log: abertura de conexão | ✅ | `websocket_manager.py` — `logger.info("WebSocket conectado")` |
| Log: recebimento de mensagem | ✅ | `main.py` — `logger.info("Mensagem WebSocket recebida")` |
| Log: encerramento | ✅ | `websocket_manager.py` — `logger.info("WebSocket desconectado")` |
| Decisões documentadas | ✅ | Seção abaixo |

### Decisões técnicas WebSocket

| Decisão | Escolha | Justificativa |
|---------|---------|---------------|
| Identificar clientes | Objeto `WebSocket` do FastAPI | Cada conexão é única; sem login acadêmico |
| Armazenar conexões | Lista `active_connections: list[WebSocket]` | Simples e eficiente para broadcast |
| Clientes desconectados | Removidos da lista em `disconnect()` e em falha de broadcast | Evita memory leak |
| Formato de mensagem | JSON (`{"type": "...", "message": "..."}`) | Estruturado, extensível para tipos de evento |

### Por que WebSocket e não polling?

Batalhas concluídas precisam notificar **todos** os usuários instantaneamente. Com REST/polling, haveria delay e carga desnecessária. WebSocket mantém canal bidirecional aberto — ideal para eventos push.

---

## O que você precisa instalar

| Componente | Obrigatório? |
|------------|--------------|
| Python 3.10+ | Sim (servidor SOAP + gateway) |
| Node.js 20+ | Sim (frontend Angular) |
| **JDK 17+** | **Sim** (cliente SOAP Java) |
| **Maven 3.8+** | **Sim** (compilar cliente Java) |

### Compilar cliente Java (obrigatório antes do gateway)

```powershell
cd soap-client-java
mvn package
```

Sem este passo, o gateway retorna HTTP 503 com instruções de compilação.
