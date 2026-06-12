import os

import uvicorn

if __name__ == "__main__":
  host = os.getenv("GATEWAY_HOST", "0.0.0.0")
  port = int(os.getenv("GATEWAY_PORT", "5000"))
  # 0.0.0.0 permite acesso de outros PCs na mesma rede/VPN
  uvicorn.run("app.main:app", host=host, port=port, reload=False)
