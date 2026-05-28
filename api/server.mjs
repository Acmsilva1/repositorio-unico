import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import aplicacaoApp from './aplicacao/server.js';
import daxApp from './dax/routes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || process.env.API_PORT || 3010);

app.use(cors());
app.use(express.json());
app.use(aplicacaoApp);
app.use(daxApp);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', modules: ['aplicacao', 'dax'] });
});

const server = app.listen(PORT, () => {
  console.log(`[Repositorio] API unificada em http://localhost:${PORT}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error('');
    console.error(`[Repositorio] Porta ${PORT} ja esta em uso.`);
    console.error('Feche o outro terminal (repositorio-aplicacao, reposiorio-dax ou outra instancia)');
    console.error('ou altere API_PORT/PORT antes de subir.');
    console.error('');
    process.exit(1);
  }

  throw error;
});
