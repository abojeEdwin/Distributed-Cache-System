import express from 'express';
import { handleGetHealth, handleGetStorage } from '../handlers/ops.js';

export function opsRouter() {
  const router = express.Router();

  router.get('/storage', handleGetStorage);
  router.get('/health', handleGetHealth);

  return router;
}

