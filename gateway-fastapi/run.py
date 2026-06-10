import uvicorn

if __name__ == "__main__":
  # reload=False evita travamentos no Windows com múltiplos processos na porta 5000
  uvicorn.run("app.main:app", host="127.0.0.1", port=5000, reload=False)
