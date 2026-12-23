import { Button } from './button';
import { FaArrowUp } from 'react-icons/fa';
import { useForm } from 'react-hook-form';

type FormData = {
  prompt: string;
};

// A simple chatbot component that allows users to input a prompt and submit it. The form uses react-hook-form for handling form state and validation.
const ChatBot = () => {
  const { register, handleSubmit, reset, formState } = useForm<FormData>();

  const onSubmit = (data: FormData) => {
    console.log(data.prompt);
    reset(); // Reset the form after submission
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(onSubmit)();
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-2 items-end border-2 p-4 rounded-3xl"
    >
      <textarea
        {...register('prompt', {
          required: true,
          validate: (data) =>
            data.trim().length > 0 || 'Prompt cannot be empty',
        })}
        // Handle the Enter key press to submit the form, but allow Shift + Enter for new lines in the textarea.
        onKeyDown={onKeyDown}
        className="w-full border-0 focus:outline-0 resize-none placeholder:text-gray-500"
        placeholder="Ask anything..."
        maxLength={1000}
      />
      <Button
        type="submit"
        disabled={!formState.isValid}
        className="rounded-full w-9 h-9"
      >
        <FaArrowUp />
      </Button>
    </form>
  );
};

export default ChatBot;
