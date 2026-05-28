# Repositório (unificado)

Aplicação modular com hall de entrada e dois módulos:

- **Fluxos** (`/fluxos`) — repositório de aplicação (React Flow + SQLite)
- **DAX** (`/dax`) — biblioteca de medidas DAX (JSON gerado)

## Rodar localmente

```bash
npm install
npm run dev
```

### Windows

- `start-repositorio.bat` — sobe API e frontend em uma janela (Ctrl+C para encerrar)

- Frontend: `http://localhost:5192`
- API: `http://localhost:3010`

Portas diferentes das apps antigas (`3001` / `5190`) para evitar `EADDRINUSE` ao rodar em paralelo.

## Estrutura

- `api/aplicacao` — rotas de fluxos (`/api/visoes`, `/api/fluxo/...`)
- `api/dax` — rotas do catálogo (`/api/data`, `/api/ping`)
- `data/aplicacao` — CSVs e `app.db`
- `data/dax` — JSONs do parse PBIP/SQL
- `web/src/shell` — hall de entrada
- `web/src/modules` — módulos visuais originais

## Variáveis

- `APLICACAO_DATA_DIR` — pasta de dados do módulo fluxos
- `DAX_DATA_DIR` — pasta de dados do módulo DAX
- `PORT` / `API_PORT` — porta da API (padrão 3010)
- `WEB_PORT` — porta do Vite (padrão 5192)
