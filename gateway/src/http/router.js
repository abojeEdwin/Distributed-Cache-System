import express from 'express';
import { usersRouter } from './routes/users.js';
import { ringRouter } from './routes/ring.js';
import { opsRouter } from './routes/ops.js';

export function createGatewayRouter() {
  const router = express.Router();

  router.use(usersRouter());
  router.use(ringRouter());
  router.use(opsRouter());

  return router;
}

