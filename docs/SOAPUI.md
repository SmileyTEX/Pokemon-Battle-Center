# Testes com SoapUI

## Pré-requisito

Servidor SOAP rodando:

```powershell
cd soap-server-spyne
python main.py
```

## Criar projeto no SoapUI

1. Abra **SoapUI** (ou SoapUI Open Source)
2. **File → New SOAP Project**
3. **Initial WSDL:** `http://localhost:8000/?wsdl`
4. Nome do projeto: `PokemonBattleCenter`
5. Clique **OK**

O SoapUI importará automaticamente as operações:
- `consultarPokemon`
- `listarPokemons`
- `consultarPokemonPorNome`
- `simularBatalha`
- `consultarRanking`
- `consultarHistoricoBatalhas`

## Teste 1 — consultarPokemon

1. Expanda `consultarPokemon`
2. Dê duplo clique em **Request 1**
3. No XML, defina: `<pokemon_id>25</pokemon_id>`
4. Clique no botão **Play** (▶)
5. Verifique resposta com dados do Pikachu

## Teste 2 — simularBatalha

1. Abra request de `simularBatalha`
2. Defina:
   ```xml
   <pokemon1_id>1</pokemon1_id>
   <pokemon2_id>4</pokemon2_id>
   ```
3. Execute e verifique `vencedor_id`, `detalhes`, etc.

## Teste 3 — Erro (entrada inválida)

1. `consultarPokemon` com `<pokemon_id>9999</pokemon_id>`
2. Deve retornar **SOAP Fault** com mensagem de erro

## Teste 4 — Cliente Java (linguagem distinta)

Com servidor SOAP ativo:

```powershell
cd soap-client-java
mvn package
java -cp target/pokemon-soap-client-1.0.0.jar br.edu.tads.pokemon.ClienteMain
```

Isso demonstra o cliente Java consumindo o mesmo WSDL testado no SoapUI.

## Exportar documentação (entrega)

1. No SoapUI, clique com botão direito no projeto
2. **Export Project** ou **Generate Documentation**
3. Salve em `docs/soapui/` como evidência da entrega

### Evidências recomendadas para o professor

- [ ] Screenshot do WSDL importado no SoapUI
- [ ] Screenshot de `consultarPokemon` com resposta 200
- [ ] Screenshot de SOAP Fault (erro simulado)
- [ ] Screenshot de `ClienteMain.java` executando no terminal
- [ ] Export XML/HTML do projeto SoapUI
