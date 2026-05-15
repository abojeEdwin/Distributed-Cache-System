import express from 'express';
import './app.service.js';
import  { handleCreateUser , handleDeleteUser, handleGetUser, handleGetUsers, handleHealth} from "./app.service.js";


const router = express.Router();

router.post('/users', handleCreateUser);
router.get('/users/:email', handleGetUser);
router.delete('/users/:email', handleDeleteUser);
router.get('/users', handleGetUsers);
router.get('/health', handleHealth);

export default router;

