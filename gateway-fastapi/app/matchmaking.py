"""Salas PvP simplificadas — dois jogadores, escolha de Pokémon, batalha automática."""

import logging
import random
import string
from dataclasses import dataclass, field
from typing import Any, Optional

from fastapi import WebSocket

logger = logging.getLogger(__name__)


@dataclass
class Jogador:
  websocket: WebSocket
  pokemon_id: Optional[int] = None
  pronto: bool = False


@dataclass
class Sala:
  codigo: str
  jogadores: list[Jogador] = field(default_factory=list)
  status: str = "aguardando"  # aguardando | escolhendo | finalizada


class MatchmakingService:
  def __init__(self):
    self._salas: dict[str, Sala] = {}
    self._ws_sala: dict[WebSocket, str] = {}

  def _gerar_codigo(self) -> str:
    while True:
      codigo = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
      if codigo not in self._salas:
        return codigo

  def _sala_do_ws(self, ws: WebSocket) -> Optional[Sala]:
    codigo = self._ws_sala.get(ws)
    return self._salas.get(codigo) if codigo else None

  async def _enviar(self, ws: WebSocket, data: dict[str, Any]):
    await ws.send_json(data)

  async def _broadcast_sala(self, sala: Sala, data: dict[str, Any]):
    for j in sala.jogadores:
      try:
        await self._enviar(j.websocket, data)
      except Exception:
        pass

  async def criar_sala(self, ws: WebSocket) -> dict:
    await self._sair(ws)
    codigo = self._gerar_codigo()
    sala = Sala(codigo=codigo, jogadores=[Jogador(websocket=ws)])
    self._salas[codigo] = sala
    self._ws_sala[ws] = codigo
    logger.info("Sala PvP criada: %s", codigo)
    return {"type": "sala_criada", "codigo": codigo, "jogadores": 1}

  async def entrar_sala(self, ws: WebSocket, codigo: str) -> dict:
    codigo = codigo.strip().upper()
    sala = self._salas.get(codigo)
    if not sala:
      return {"type": "erro", "message": "Sala não encontrada."}
    if len(sala.jogadores) >= 2:
      return {"type": "erro", "message": "Sala cheia (máx. 2 jogadores)."}
    if ws in self._ws_sala:
      await self._sair(ws)

    sala.jogadores.append(Jogador(websocket=ws))
    sala.status = "escolhendo"
    self._ws_sala[ws] = codigo
    logger.info("Jogador entrou na sala %s. Total: 2", codigo)
    await self._broadcast_sala(
      sala,
      {"type": "sala_atualizada", "codigo": codigo, "jogadores": 2, "status": sala.status},
    )
    return {"type": "sala_entrou", "codigo": codigo, "jogadores": 2}

  async def escolher_pokemon(self, ws: WebSocket, pokemon_id: int) -> dict:
    sala = self._sala_do_ws(ws)
    if not sala:
      return {"type": "erro", "message": "Você não está em uma sala."}
    jogador = next((j for j in sala.jogadores if j.websocket is ws), None)
    if not jogador:
      return {"type": "erro", "message": "Jogador não encontrado."}
    jogador.pokemon_id = pokemon_id
    jogador.pronto = False
    await self._broadcast_sala(
      sala,
      {
        "type": "pokemon_escolhido",
        "codigo": sala.codigo,
        "jogadores_prontos": sum(1 for j in sala.jogadores if j.pokemon_id),
      },
    )
    return {"type": "ok", "message": f"Pokémon #{pokemon_id} selecionado."}

  async def marcar_pronto(self, ws: WebSocket) -> Optional[dict]:
    sala = self._sala_do_ws(ws)
    if not sala:
      return {"type": "erro", "message": "Você não está em uma sala."}
    if len(sala.jogadores) < 2:
      return {"type": "erro", "message": "Aguardando o segundo jogador..."}

    jogador = next((j for j in sala.jogadores if j.websocket is ws), None)
    if not jogador or jogador.pokemon_id is None:
      return {"type": "erro", "message": "Escolha um Pokémon antes de ficar pronto."}

    jogador.pronto = True
    await self._broadcast_sala(
      sala,
      {
        "type": "jogador_pronto",
        "codigo": sala.codigo,
        "prontos": sum(1 for j in sala.jogadores if j.pronto),
        "total": len(sala.jogadores),
      },
    )

    if all(j.pronto and j.pokemon_id for j in sala.jogadores):
      return {"type": "iniciar_batalha", "sala": sala}
    return None

  async def _sair(self, ws: WebSocket):
    codigo = self._ws_sala.pop(ws, None)
    if not codigo:
      return
    sala = self._salas.get(codigo)
    if not sala:
      return
    sala.jogadores = [j for j in sala.jogadores if j.websocket is not ws]
    if not sala.jogadores:
      del self._salas[codigo]
      logger.info("Sala %s removida (vazia).", codigo)
    else:
      sala.status = "aguardando"
      await self._broadcast_sala(
        sala,
        {"type": "oponente_saiu", "codigo": codigo, "jogadores": len(sala.jogadores)},
      )

  async def desconectar(self, ws: WebSocket):
    await self._sair(ws)


matchmaking = MatchmakingService()
