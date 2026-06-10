# Plano de Implementação Passo a Passo

## Fase 1 — Fundação (Domínio e SOAP Server)

- [x] Definir entidades `Pokemon` e `Batalha`
- [x] Criar `PokemonRepository` com dados seed em memória
- [x] Implementar regra de batalha (score por atributos)
- [x] Configurar Spyne com tipos complexos (`PokemonType`, `BatalhaType`)
- [x] Expor operações SOAP com WSDL automático
- [x] Tratamento de erros via SOAP Fault

**Validação:** Acessar `http://localhost:8000/?wsdl` e testar com SoapUI ou Zeep.

---

## Fase 2 — Cliente SOAP Java

- [x] Criar projeto Maven com JAX-WS
- [x] Implementar `PokemonSoapClient` (envelope SOAP 1.1)
- [x] Criar `SoapBridge` CLI (JSON in/out)
- [x] Empacotar com `maven-shade-plugin`

**Validação:** `mvn package` e testar CLI com servidor SOAP ativo.

---

## Fase 3 — Gateway FastAPI

- [x] Configurar FastAPI com CORS
- [x] Implementar `PokemonSoapClient` (Zeep + fallback Java)
- [x] Mapear endpoints REST → operações SOAP
- [x] Implementar `ConnectionManager` para WebSocket
- [x] Broadcast após `POST /api/batalhas`

**Validação:** Swagger em `http://localhost:5000/docs` e teste de batalha.

---

## Fase 4 — Frontend Angular 21

- [x] Scaffold Angular 21 (standalone, routing, SCSS)
- [x] Criar modelos TypeScript
- [x] Implementar `ApiService` e `WebsocketService` (Signals)
- [x] Tela Pokédex (listagem + busca)
- [x] Tela Batalha (seleção + simulação)
- [x] Tela Ranking (tabela + histórico)
- [x] UI inspirada em Pokédex (tema escuro, amarelo Pokémon)
- [x] Toast de notificação WebSocket

**Validação:** `npm run build` sem erros; teste E2E manual.

---

## Fase 5 — Documentação e Entrega

- [x] README com instruções de execução
- [x] Diagramas de arquitetura (Mermaid)
- [x] Casos de uso documentados
- [x] Scripts PowerShell de inicialização
- [x] `.gitignore` configurado

---

## Ordem de Execução para Demonstração

1. Iniciar **Servidor SOAP** → confirmar WSDL
2. Iniciar **Gateway** → confirmar `/health` e `/api/pokemons`
3. Iniciar **Frontend** → abrir `localhost:4200`
4. Abrir **duas abas** do navegador
5. Em uma aba, simular batalha
6. Na outra aba, observar notificação WebSocket em tempo real

---

## Melhorias Futuras (opcional)

- [ ] Persistência em banco de dados (PostgreSQL)
- [ ] Autenticação de usuários
- [ ] Docker Compose para todos os serviços
- [ ] Testes automatizados (pytest, JUnit, Jasmine)
- [ ] CI/CD com GitHub Actions
- [ ] Tipagem de vantagem elemental (Fire > Grass > Water)
