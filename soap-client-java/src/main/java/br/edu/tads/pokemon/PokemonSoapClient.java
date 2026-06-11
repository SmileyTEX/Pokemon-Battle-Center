package br.edu.tads.pokemon;

import br.edu.tads.pokemon.model.Batalha;
import br.edu.tads.pokemon.model.Pokemon;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Cliente SOAP que consome o WSDL gerado pelo servidor Spyne (SOAP 1.1 manual).
 */
public class PokemonSoapClient {

  private static final String NS = "pokemon.battle.center";
  private static final String WSDL_DEFAULT = "http://localhost:8000/?wsdl";
  private static final Pattern POKEMON_BLOCK =
      Pattern.compile("<(?:tns:)?PokemonType>(.*?)</(?:tns:)?PokemonType>", Pattern.DOTALL);
  private static final Pattern BATALHA_BLOCK =
      Pattern.compile("<(?:tns:)?BatalhaType>(.*?)</(?:tns:)?BatalhaType>", Pattern.DOTALL);

  private final String wsdlUrl;

  public PokemonSoapClient(String wsdlUrl) {
    this.wsdlUrl = wsdlUrl;
  }

  public PokemonSoapClient() {
    this(System.getenv().getOrDefault("SOAP_WSDL_URL", WSDL_DEFAULT));
  }

  private String sendSoap(String operation, String innerXml) throws Exception {
    String envelope =
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>"
            + "<soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\" "
            + "xmlns:tns=\"" + NS + "\">"
            + "<soapenv:Header/>"
            + "<soapenv:Body>"
            + "<tns:" + operation + ">" + innerXml + "</tns:" + operation + ">"
            + "</soapenv:Body>"
            + "</soapenv:Envelope>";

    java.net.HttpURLConnection conn =
        (java.net.HttpURLConnection) new URL(wsdlUrl.replace("?wsdl", "")).openConnection();
    conn.setRequestMethod("POST");
    conn.setRequestProperty("Content-Type", "text/xml; charset=utf-8");
    conn.setDoOutput(true);
    conn.getOutputStream().write(envelope.getBytes(java.nio.charset.StandardCharsets.UTF_8));

    int code = conn.getResponseCode();
    java.io.InputStream stream =
        code >= 400 ? conn.getErrorStream() : conn.getInputStream();
    if (stream == null) {
      throw new RuntimeException("Resposta vazia do servidor SOAP (HTTP " + code + ")");
    }
    return new String(stream.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
  }

  private String tns(String tag, String value) {
    return "<tns:" + tag + ">" + value + "</tns:" + tag + ">";
  }

  private String extractTag(String xml, String tag) {
    Pattern p = Pattern.compile("<(?:tns:)?" + tag + ">([^<]*)</(?:tns:)?" + tag + ">");
    Matcher m = p.matcher(xml);
    return m.find() ? m.group(1).trim() : "";
  }

  private int extractInt(String xml, String tag) {
    String value = extractTag(xml, tag);
    if (value.isEmpty()) {
      throw new RuntimeException("Campo SOAP ausente: " + tag);
    }
    return Integer.parseInt(value);
  }

  private Pokemon parsePokemon(String block) {
    Pokemon p = new Pokemon();
    p.id = extractInt(block, "id");
    p.nome = extractTag(block, "nome");
    p.tipo = extractTag(block, "tipo");
    p.hp = extractInt(block, "hp");
    p.ataque = extractInt(block, "ataque");
    p.defesa = extractInt(block, "defesa");
    p.vitorias = extractInt(block, "vitorias");
    p.derrotas = extractInt(block, "derrotas");
    return p;
  }

  private List<Pokemon> parsePokemonList(String xml) {
    List<Pokemon> list = new ArrayList<>();
    Matcher m = POKEMON_BLOCK.matcher(xml);
    while (m.find()) {
      list.add(parsePokemon(m.group(1)));
    }
    if (list.isEmpty() && xml.contains("PokemonType")) {
      list.add(parsePokemon(xml));
    }
    return list;
  }

  public Pokemon consultarPokemon(int pokemonId) throws Exception {
    String xml = sendSoap("consultarPokemon", tns("pokemon_id", String.valueOf(pokemonId)));
    if (xml.contains("Fault") || xml.contains("não encontrado")) {
      throw new RuntimeException("Pokémon não encontrado: " + pokemonId);
    }
    Matcher m = POKEMON_BLOCK.matcher(xml);
    if (m.find()) {
      return parsePokemon(m.group(1));
    }
    return parsePokemon(xml);
  }

  public List<Pokemon> listarPokemons() throws Exception {
    return parsePokemonList(sendSoap("listarPokemons", ""));
  }

  public List<Pokemon> consultarPokemonPorNome(String nome) throws Exception {
    return parsePokemonList(sendSoap("consultarPokemonPorNome", tns("nome", nome)));
  }

  public Batalha simularBatalha(int id1, int id2) throws Exception {
    String xml =
        sendSoap(
            "simularBatalha",
            tns("pokemon1_id", String.valueOf(id1)) + tns("pokemon2_id", String.valueOf(id2)));
    if (xml.contains("Fault")) {
      String msg = extractTag(xml, "faultstring");
      throw new RuntimeException(msg.isEmpty() ? "Erro na batalha" : msg);
    }
    Matcher m = BATALHA_BLOCK.matcher(xml);
    String block = m.find() ? m.group(1) : xml;
    Batalha b = new Batalha();
    b.id = extractInt(block, "id");
    b.pokemon1_id = extractInt(block, "pokemon1_id");
    b.pokemon2_id = extractInt(block, "pokemon2_id");
    b.vencedor_id = extractInt(block, "vencedor_id");
    b.perdedor_id = extractInt(block, "perdedor_id");
    b.data = extractTag(block, "data");
    b.detalhes = extractTag(block, "detalhes");
    return b;
  }

  public List<Pokemon> consultarRanking() throws Exception {
    return parsePokemonList(sendSoap("consultarRanking", ""));
  }

  public List<Batalha> consultarHistoricoBatalhas() throws Exception {
    String xml = sendSoap("consultarHistoricoBatalhas", "");
    List<Batalha> list = new ArrayList<>();
    Matcher m = BATALHA_BLOCK.matcher(xml);
    while (m.find()) {
      String block = m.group(1);
      Batalha b = new Batalha();
      b.id = extractInt(block, "id");
      b.pokemon1_id = extractInt(block, "pokemon1_id");
      b.pokemon2_id = extractInt(block, "pokemon2_id");
      b.vencedor_id = extractInt(block, "vencedor_id");
      b.perdedor_id = extractInt(block, "perdedor_id");
      b.data = extractTag(block, "data");
      b.detalhes = extractTag(block, "detalhes");
      list.add(b);
    }
    return list;
  }
}
