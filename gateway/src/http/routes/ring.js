import express from 'express';
import {
  handleAddRing,
  handleGetRing,
  handleRemoveRing
} from '../handlers/ring.js';

export function ringRouter() {
  const router = express.Router();

  router.get('/ring', handleGetRing);
  router.post('/ring/remove', handleRemoveRing);
  router.post('/ring/add', handleAddRing);

  return router;
}

