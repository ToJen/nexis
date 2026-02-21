import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { MemoryStore } from './services/memoryStore';
import { createMemoryRoutes } from './routes/memory';
import { setupSwagger } from './docs/swagger';

const app = express();
const PORT = process.env.PORT || 3001;
const store = new MemoryStore();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
app.use('/', createMemoryRoutes(store));

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'nexis-backend' }));

setupSwagger(app);

app.listen(PORT, () => {
  console.log(`Nexis backend running at http://localhost:${PORT}`);
});
