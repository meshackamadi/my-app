import type { Request, Response } from 'express';
import { getConversationHistory as findConversationHistory } from '../repositories/conversation.repository.ts';
import { sendMessage as generateReply } from '../services/chat.services.ts';
import z from 'zod';

const chatSchema = z.object({
  prompt: z
    .string()
    .trim() //eliminate whitespace from both ends of the string
    .max(1000, 'Prompt must be at most 1000 characters long') // controls the maximum length of the prompt
    .min(1, 'Prompt must be at least 1 character long'),
  sessionHistory: z
    .string()
    .uuid('Conversation history must be a valid UUID')
    .optional(),
});
export const sessionIDSchema = z
  .string()
  .uuid('Session ID must be a valid UUID');

// Request validation and response handling for every route live in this controller.
export const chatController = {
  home(_req: Request, res: Response) {
    return res.send('Hello World');
  },

  hello(_req: Request, res: Response) {
    return res.json({ message: 'Hello there! my name is Mesh' });
  },

  getHistory(req: Request, res: Response) {
    const sessionID = sessionIDSchema.safeParse(req.params.sessionID);
    if (!sessionID.success) {
      return res
        .status(400)
        .json({ error: sessionID.error.issues[0]?.message });
    }

    return res.json({
      sessionHistory: sessionID.data,
      history: findConversationHistory(sessionID.data),
    });
  },

  async sendMessage(req: Request, res: Response) {
    const validatedData = chatSchema.safeParse(req.body);
    if (!validatedData.success) {
      return res
        .status(400)
        .json({ error: validatedData.error.issues.map((i) => i.message) });
    }

    const { prompt } = validatedData.data;
    const sessionID = validatedData.data.sessionHistory ?? crypto.randomUUID();

    try {
      const reply = await generateReply({ prompt, sessionID });
      return res.json({
        message: reply,
        sessionHistory: sessionID,
        history: findConversationHistory(sessionID),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Something went wrong' });
    }
  },
};
