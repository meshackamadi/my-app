import express from 'express';
import { chatController } from './controllers/chat.controller.ts';

const router = express.Router();

// Route declarations map HTTP paths to controller handlers.
router.get('/', chatController.home);
router.get('/api/hello', chatController.hello);
router.post('/api/chat', chatController.sendMessage);
router.get('/api/chat/:sessionID/history', chatController.getHistory);

export default router;
