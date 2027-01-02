import { Button } from '../ui/button';
import { FaArrowUp } from 'react-icons/fa';
import { useForm } from 'react-hook-form';
import { useState, useRef } from 'react';
import axios from 'axios';
import TypingIndicator from './TypingIndicator';
import type { Message } from './ChatMessages';
import ChatMessages from './ChatMessages';

type FormData = {
  prompt: string;
};

// A simple chatbot component that allows users to input a prompt and submit it. The form uses react-hook-form for handling form state and validation.
const ChatBot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      content: 'Hello, how can I help you?',
    },
  ]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [error, setError] = useState('');

  const sessionID = useRef(crypto.randomUUID()); // Generate a unique session ID
  const { register, handleSubmit, reset, formState } = useForm<FormData>();

  const onSubmit = async ({ prompt }: FormData) => {
    try {
      setMessages((prev) => [
        ...prev,
        {
          role: 'user',
          content: prompt,
        },
      ]); // Add the user's prompt to the messages state
      setIsBotTyping(true); // Set the bot typing state to true while waiting for the response
      setError(''); // Clear any previous errors before making the request
      try {
        const { data } = await axios.post<{ message: string }>('/api/chat', {
          prompt,
          sessionHistory: sessionID.current,
        });
        setMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            content: data.message,
          },
        ]);
        reset({ prompt: '' }); // Reset the form after submission
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.error(
            'Chat request failed:',
            error.response?.data ?? error.message
          );
        } else {
          console.error('Chat request failed:', error);
        }
      }
    } catch (error) {
      console.error(error);
      setError('Something went wrong. Please try again!');
    } finally {
      setIsBotTyping(false); // Ensure the bot typing state is reset in case of an error
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col flex-1 gap-3 mb-10 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        <ChatMessages messages={messages} />
        {isBotTyping && <TypingIndicator />}
        {error && <p className="text-red-500">{error}</p>}
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-2 items-end border-2 p-4 rounded-3xl"
      >
        <textarea
          {...register('prompt', {
            required: true,
            validate: (data) =>
              data.trim().length > 0 || 'Prompt cannot be empty', // to ensure prompt is not just whitespace
          })}
          autoFocus
          // Handle the Enter key press to submit the form, but allow Shift + Enter for new lines in the textarea.
          onKeyDown={onKeyDown}
          className="w-full border-0 focus:outline-0 resize-none placeholder:text-gray-500"
          placeholder="Ask anything..."
          maxLength={1000}
        />
        <Button
          type="submit"
          disabled={!formState.isValid} // Disable the submit button if prompt is empty/invalid
          className="rounded-full w-9 h-9"
        >
          <FaArrowUp />
        </Button>
      </form>
    </div>
  );
};

export default ChatBot;
