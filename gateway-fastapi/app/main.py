import json
import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.soap_client import (
  PokemonSoapClient,
  SoapClientError,
  SoapClientNotConfiguredError,
  resolve_java_executable,
  validate_java_client,
)
from app.matchmaking import matchmaking
from app.websocket_manager import manager

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

SOAP_WSDL = os.getenv("SOAP_WSDL_URL", "http://localhost:8000/?wsdl")
SOAP_CLIENT_JAR = os.getenv("SOAP_CLIENT_JAR")

_soap_client: PokemonSoapClient | None = None


def get_soap_client() -> PokemonSoapClient:
  global _soap_client
  if _soap_client is None:
    _soap_client = PokemonSoapClient(SOAP_WSDL, SOAP_CLIENT_JAR)
  return _soap_client


@asynccontextmanager
async def lifespan(app: FastAPI):
  try:
    jar = validate_java_client(SOAP_CLIENT_JAR)
    logger.info("Cliente SOAP Java pronto: %s", jar)
  except SoapClientNotConfiguredError as e:
    logger.warning("Cliente SOAP Java indisponível — APIs SOAP retornarão 503: %s", e)
  logger.info("Gateway ativo. WSDL: %s", SOAP_WSDL)
  yield


app = FastAPI(
  title="Pokémon Battle Center Gateway",
  description="API Gateway REST + WebSocket para o sistema distribuído",
  version="1.0.0",
  lifespan=lifespan,
)

app.add_middleware(
  CORSMiddleware,
  allow_origins=["*"],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)


class BatalhaRequest(BaseModel):
  pokemon1_id: int
  pokemon2_id: int


@app.get("/")
def root():
  return {
    "service": "Pokémon Battle Center — Gateway API",
    "frontend": "http://localhost:4200",
    "docs": "http://localhost:5000/docs",
    "health": "http://localhost:5000/health",
    "websocket": "ws://localhost:5000/ws",
    "nota": "Esta porta é só a API. Abra o frontend em localhost:4200",
  }


@app.get("/health")
def health():
  try:
    jar = validate_java_client(SOAP_CLIENT_JAR)
    return {
      "status": "ok",
      "service": "gateway-fastapi",
      "soap_client": "java",
      "java_executable": resolve_java_executable(),
      "soap_client_jar": str(jar),
      "soap_server_wsdl": SOAP_WSDL,
    }
  except SoapClientNotConfiguredError as e:
    java_info = None
    try:
      java_info = resolve_java_executable()
    except SoapClientNotConfiguredError:
      pass
    return {
      "status": "degraded",
      "service": "gateway-fastapi",
      "java_executable": java_info,
      "error": str(e),
    }


@app.get("/api/pokemons")
def listar_pokemons():
  try:
    return get_soap_client().listar_pokemons()
  except SoapClientNotConfiguredError as e:
    raise HTTPException(status_code=503, detail=str(e)) from e
  except Exception as e:
    raise HTTPException(status_code=502, detail=str(e)) from e


@app.get("/api/pokemons/{pokemon_id}")
def consultar_pokemon(pokemon_id: int):
  try:
    return get_soap_client().consultar_pokemon(pokemon_id)
  except SoapClientError as e:
    raise HTTPException(status_code=404, detail=str(e)) from e
  except SoapClientNotConfiguredError as e:
    raise HTTPException(status_code=503, detail=str(e)) from e
  except Exception as e:
    raise HTTPException(status_code=502, detail=str(e)) from e


@app.get("/api/pokemons/busca/{nome}")
def buscar_pokemon(nome: str):
  try:
    return get_soap_client().consultar_pokemon_por_nome(nome)
  except SoapClientNotConfiguredError as e:
    raise HTTPException(status_code=503, detail=str(e)) from e
  except Exception as e:
    raise HTTPException(status_code=502, detail=str(e)) from e


@app.post("/api/batalhas")
async def simular_batalha(body: BatalhaRequest):
  try:
    resultado = get_soap_client().simular_batalha(body.pokemon1_id, body.pokemon2_id)
    await manager.broadcast(
      {
        "type": "batalha_concluida",
        "batalha": resultado,
        "message": resultado.get("detalhes", "Batalha concluída!"),
      }
    )
    return resultado
  except SoapClientError as e:
    raise HTTPException(status_code=400, detail=str(e)) from e
  except SoapClientNotConfiguredError as e:
    raise HTTPException(status_code=503, detail=str(e)) from e
  except Exception as e:
    raise HTTPException(status_code=502, detail=str(e)) from e


@app.get("/api/ranking")
def consultar_ranking():
  try:
    return get_soap_client().consultar_ranking()
  except SoapClientNotConfiguredError as e:
    raise HTTPException(status_code=503, detail=str(e)) from e
  except Exception as e:
    raise HTTPException(status_code=502, detail=str(e)) from e


@app.get("/api/historico")
def consultar_historico():
  try:
    return get_soap_client().consultar_historico_batalhas()
  except SoapClientNotConfiguredError as e:
    raise HTTPException(status_code=503, detail=str(e)) from e
  except Exception as e:
    raise HTTPException(status_code=502, detail=str(e)) from e


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
  await manager.connect(websocket)
  try:
    while True:
      raw = await websocket.receive_text()
      logger.info("Mensagem WebSocket recebida: %s", raw)

      try:
        msg = json.loads(raw)
      except json.JSONDecodeError:
        await manager.send_personal(
          websocket, {"type": "echo", "message": f"Recebido: {raw}"}
        )
        continue

      action = msg.get("action")
      resposta = None

      if action == "criar_sala":
        resposta = await matchmaking.criar_sala(websocket)
      elif action == "entrar_sala":
        resposta = await matchmaking.entrar_sala(websocket, msg.get("codigo", ""))
      elif action == "escolher_pokemon":
        resposta = await matchmaking.escolher_pokemon(websocket, int(msg.get("pokemon_id", 0)))
      elif action == "pronto":
        resposta = await matchmaking.marcar_pronto(websocket)
        if resposta and resposta.get("type") == "iniciar_batalha":
          sala = resposta["sala"]
          j1, j2 = sala.jogadores[0], sala.jogadores[1]
          try:
            resultado = get_soap_client().simular_batalha(j1.pokemon_id, j2.pokemon_id)
            payload = {
              "type": "batalha_pvp",
              "codigo": sala.codigo,
              "batalha": resultado,
              "message": resultado.get("detalhes", "Batalha PvP concluída!"),
            }
            await matchmaking._broadcast_sala(sala, payload)
            await manager.broadcast(payload)
            sala.status = "finalizada"
          except Exception as e:
            await matchmaking._broadcast_sala(
              sala, {"type": "erro", "message": str(e)}
            )
          continue
      elif action == "sair_sala":
        await matchmaking.desconectar(websocket)
        resposta = {"type": "ok", "message": "Você saiu da sala."}
      else:
        resposta = {"type": "erro", "message": f"Ação desconhecida: {action}"}

      if resposta and resposta.get("type") != "iniciar_batalha":
        await manager.send_personal(websocket, resposta)

  except WebSocketDisconnect:
    await matchmaking.desconectar(websocket)
    manager.disconnect(websocket)
