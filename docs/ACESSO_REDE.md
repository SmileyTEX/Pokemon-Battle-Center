# Acesso na mesma rede / VPN

## Quem hospeda (sua máquina)

1. Suba os 3 serviços:
   ```powershell
   cd soap-server-spyne && python main.py
   cd gateway-fastapi && python run.py
   cd frontend-angular && npm start
   ```

2. Descubra seu IP:
   ```powershell
   ipconfig
   ```
   Use o IPv4 da VPN ou Wi‑Fi (ex: `192.168.1.50`).

3. Libere o firewall (PowerShell **como Administrador**):
   ```powershell
   New-NetFirewallRule -DisplayName "PokeBattle API" -Direction Inbound -Port 5000 -Protocol TCP -Action Allow
   New-NetFirewallRule -DisplayName "PokeBattle Web" -Direction Inbound -Port 4200 -Protocol TCP -Action Allow
   ```

4. Teste na **sua** máquina:
   - http://localhost:5000/health
   - http://SEU_IP:5000/health

## Quem acessa (colega na mesma rede/VPN)

Abra no navegador:
```
http://SEU_IP:4200
```

**Não** use `localhost` — use o IP de quem está hospedando.

O frontend detecta o host automaticamente e chama a API em `http://SEU_IP:5000`.

## Se a API ainda falhar

| Teste | Esperado |
|-------|----------|
| Colega abre `http://SEU_IP:5000/health` | JSON com `"status"` |
| Colega abre `http://SEU_IP:4200` | Interface Angular |
| VPN isolada (cada cliente só vê a si) | Não funciona — use mesma LAN ou cada um roda local |

## Cada um roda no próprio PC

Clone o repositório e use `localhost` normalmente — não precisa de IP da rede.
