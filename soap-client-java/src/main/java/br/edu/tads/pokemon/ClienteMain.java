package br.edu.tads.pokemon;

import br.edu.tads.pokemon.model.Pokemon;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;

/**
 * Demonstração standalone do cliente SOAP Java consumindo servidor Python (Spyne).
 * Uso: mvn exec:java -Dexec.mainClass=br.edu.tads.pokemon.ClienteMain
 * Ou após mvn package: java -cp target/pokemon-soap-client-1.0.0.jar br.edu.tads.pokemon.ClienteMain
 */
public class ClienteMain {

  private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();

  public static void main(String[] args) {
  System.out.println("=== Cliente SOAP Java → Servidor Python (Spyne) ===\n");
    try {
      PokemonSoapClient client = new PokemonSoapClient();

      System.out.println("1) consultarPokemon(25):");
      Pokemon pikachu = client.consultarPokemon(25);
      System.out.println(GSON.toJson(pikachu));

      System.out.println("\n2) consultarRanking():");
      client.consultarRanking().forEach(p -> System.out.printf("  #%d %s — %dV/%dD%n", p.id, p.nome, p.vitorias, p.derrotas));

      System.out.println("\n3) simularBatalha(1, 4):");
      System.out.println(GSON.toJson(client.simularBatalha(1, 4)));

      System.out.println("\nCliente Java executado com sucesso.");
    } catch (Exception e) {
      System.err.println("Erro: " + e.getMessage());
      System.exit(1);
    }
  }
}
