"""Servidor SOAP Pokémon Battle Center — Spyne + Werkzeug."""

from werkzeug.serving import run_simple
from service.pokemon_service import wsgi_app

HOST = "0.0.0.0"
PORT = 8000

if __name__ == "__main__":
  print(f"Servidor SOAP rodando em http://{HOST}:{PORT}")
  print(f"WSDL disponível em http://localhost:{PORT}/?wsdl")
  run_simple(HOST, PORT, wsgi_app, use_reloader=False, use_debugger=False)
