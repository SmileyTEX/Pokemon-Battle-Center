package br.edu.tads.pokemon;

import br.edu.tads.pokemon.model.Batalha;
import br.edu.tads.pokemon.model.Pokemon;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import java.lang.reflect.Type;
import java.util.List;
import java.util.Map;

/**
 * Ponte CLI JSON ↔ SOAP para integração com o Gateway FastAPI.
 * Uso: java -jar pokemon-soap-client.jar '{"operation":"consultarPokemon","params":{"pokemon_id":1}}'
 */
public class SoapBridge {

  private static final Gson GSON = new Gson();

  public static void main(String[] args) {
    if (args.length == 0) {
      System.err.println("Payload JSON obrigatório.");
      System.exit(1);
    }
    try {
      Type mapType = new TypeToken<Map<String, Object>>() {}.getType();
      Map<String, Object> request = GSON.fromJson(args[0], mapType);
      String operation = (String) request.get("operation");
      @SuppressWarnings("unchecked")
      Map<String, Object> params = (Map<String, Object>) request.get("params");

      PokemonSoapClient client = new PokemonSoapClient();
      Object result = execute(client, operation, params);
      System.out.println(GSON.toJson(result));
    } catch (Exception e) {
      System.err.println(e.getMessage());
      System.exit(1);
    }
  }

  private static Object execute(
      PokemonSoapClient client, String operation, Map<String, Object> params) throws Exception {
    return switch (operation) {
      case "consultarPokemon" -> client.consultarPokemon(((Number) params.get("pokemon_id")).intValue());
      case "listarPokemons" -> client.listarPokemons();
      case "consultarPokemonPorNome" -> client.consultarPokemonPorNome((String) params.get("nome"));
      case "simularBatalha" ->
          client.simularBatalha(
              ((Number) params.get("pokemon1_id")).intValue(),
              ((Number) params.get("pokemon2_id")).intValue());
      case "consultarRanking" -> client.consultarRanking();
      case "consultarHistoricoBatalhas" -> client.consultarHistoricoBatalhas();
      default -> throw new IllegalArgumentException("Operação desconhecida: " + operation);
    };
  }
}
