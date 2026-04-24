import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import apiRoutes from './routes';
import { setupWebSocket } from './websocket';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

const httpServer = createServer(app);

// Setup WebSockets
setupWebSocket(httpServer);

httpServer.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
