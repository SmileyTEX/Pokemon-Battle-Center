"""Ponte para o cliente SOAP Java (JAX-WS).

O Gateway NÃO consome SOAP diretamente — toda chamada passa pelo JAR Java,
garantindo interoperabilidade entre linguagens distintas (Python servidor / Java cliente).
"""

import json
import os
import shutil
import subprocess
from pathlib import Path
from typing import Any, Optional

ROOT_DIR = Path(__file__).resolve().parents[2]
DEFAULT_JAR = ROOT_DIR / "soap-client-java" / "target" / "pokemon-soap-client-1.0.0.jar"


class SoapClientError(Exception):
  pass


class SoapClientNotConfiguredError(SoapClientError):
  pass


def _resolve_jar(java_jar: Optional[str]) -> Path:
  raw = java_jar or os.getenv("SOAP_CLIENT_JAR") or str(DEFAULT_JAR)
  return Path(raw).resolve()


def resolve_java_executable() -> str:
  """Localiza java.exe via PATH ou JAVA_HOME (comum no Windows)."""
  found = shutil.which("java")
  if found:
    return found

  java_home = os.getenv("JAVA_HOME")
  if java_home:
    candidate = Path(java_home) / "bin" / "java.exe"
    if candidate.is_file():
      return str(candidate)
    candidate = Path(java_home) / "bin" / "java"
    if candidate.is_file():
      return str(candidate)

  raise SoapClientNotConfiguredError(
    "JDK não encontrado. Verifique JAVA_HOME ou adicione ao PATH:\n"
    "  C:\\Program Files\\Java\\jdk-17\\bin\n"
    "(atenção: o nome da pasta é jdk-17, não idk-17)"
  )


def validate_java_client(java_jar: Optional[str] = None) -> Path:
  """Valida JDK e JAR do cliente Java antes de aceitar requisições."""
  resolve_java_executable()

  jar_path = _resolve_jar(java_jar)
  if not jar_path.is_file():
    raise SoapClientNotConfiguredError(
      f"Cliente Java SOAP não compilado: {jar_path}\n"
      "Execute: cd soap-client-java && mvn package"
    )
  return jar_path


class PokemonSoapClient:
  """Encapsula chamadas ao cliente Java via subprocess (JSON ↔ SOAP XML)."""

  def __init__(self, wsdl_url: str, java_jar: Optional[str] = None):
    self.wsdl_url = wsdl_url
    self.java_jar = _resolve_jar(java_jar)
    self._java_exe: Optional[str] = None
    os.environ.setdefault("SOAP_WSDL_URL", wsdl_url)

  @property
  def java_exe(self) -> str:
    if self._java_exe is None:
      self._java_exe = resolve_java_executable()
    return self._java_exe

  def _invoke(self, operation: str, params: Optional[dict] = None) -> Any:
    if not self.java_jar.is_file():
      raise SoapClientNotConfiguredError(
        f"JAR não encontrado: {self.java_jar}. Compile com 'mvn package' em soap-client-java."
      )

    payload = json.dumps({"operation": operation, "params": params or {}})
    env = os.environ.copy()
    env["SOAP_WSDL_URL"] = self.wsdl_url

    result = subprocess.run(
      [self.java_exe, "-jar", str(self.java_jar), payload],
      capture_output=True,
      text=True,
      timeout=30,
      env=env,
    )
    if result.returncode != 0:
      stderr = (result.stderr or "").strip()
      raise SoapClientError(stderr or f"Erro na operação SOAP '{operation}'")
    return json.loads(result.stdout)

  def consultar_pokemon(self, pokemon_id: int) -> dict:
    return self._invoke("consultarPokemon", {"pokemon_id": pokemon_id})

  def listar_pokemons(self) -> list[dict]:
    return self._invoke("listarPokemons")

  def consultar_pokemon_por_nome(self, nome: str) -> list[dict]:
    return self._invoke("consultarPokemonPorNome", {"nome": nome})

  def simular_batalha(self, pokemon1_id: int, pokemon2_id: int) -> dict:
    return self._invoke(
      "simularBatalha",
      {"pokemon1_id": pokemon1_id, "pokemon2_id": pokemon2_id},
    )

  def consultar_ranking(self) -> list[dict]:
    return self._invoke("consultarRanking")

  def consultar_historico_batalhas(self) -> list[dict]:
    return self._invoke("consultarHistoricoBatalhas")
