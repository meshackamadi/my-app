import Groq from 'groq-sdk';
import {
  addAssistantMessage,
  addUserMessage,
  getSessionHistory,
} from '../repositories/conversation.repository.ts';

// Implementation of the chat service
const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Function to send a message to the model and get a response
export async function sendMessage({
  prompt,
  sessionID,
}: {
  prompt: string;
  sessionID: string;
}) {
  addUserMessage(sessionID, prompt);

  // Send the conversation history to the model and get a response
  const response = await client.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    messages: getSessionHistory(sessionID),
    temperature: 0.2,
    max_tokens: 100,
  });

  // Extract the assistant's reply from the response and add it to the session history
  const reply =
    response.choices[0]?.message.content ?? 'No response from model.';
  addAssistantMessage(sessionID, reply);

  return reply;
}
