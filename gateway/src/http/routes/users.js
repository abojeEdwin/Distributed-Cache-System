import express from 'express';
import {
  handleCreateUser,
  handleDeleteUser,
  handleGetUser
} from '../handlers/users.js';

export function usersRouter() {
  const router = express.Router();

  router.post('/users', handleCreateUser);
  router.get('/users/:email', handleGetUser);
  router.delete('/users/:email', handleDeleteUser);

  return router;
}

