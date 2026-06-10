import json
import logging
from typing import Any
from fastapi import WebSocket

logger = logging.getLogger(__name__)


class ConnectionManager:
  def __init__(self):
    self.active_connections: list[WebSocket] = []

  async def connect(self, websocket: WebSocket):
    await websocket.accept()
    self.active_connections.append(websocket)
    logger.info("WebSocket conectado. Total: %d", len(self.active_connections))
    await self.send_personal(
      websocket,
      {"type": "connection", "message": "Conectado ao Pokémon Battle Center"},
    )

  def disconnect(self, websocket: WebSocket):
    if websocket in self.active_connections:
      self.active_connections.remove(websocket)
    logger.info("WebSocket desconectado. Total: %d", len(self.active_connections))

  async def send_personal(self, websocket: WebSocket, data: dict[str, Any]):
    await websocket.send_text(json.dumps(data, ensure_ascii=False))

  async def broadcast(self, data: dict[str, Any]):
    message = json.dumps(data, ensure_ascii=False)
    dead: list[WebSocket] = []
    for connection in self.active_connections:
      try:
        await connection.send_text(message)
      except Exception:
        dead.append(connection)
    for conn in dead:
      self.disconnect(conn)
    logger.info("Broadcast enviado para %d clientes", len(self.active_connections))


manager = ConnectionManager()
