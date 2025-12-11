import React, { useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { InputAreaProps } from '../types';

const InputArea: React.FC<InputAreaProps> = ({ onSend, disabled, isThinking }) => {
  const [input, setInput] = React.useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !disabled) {
      onSend(input);
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-6 pt-2 bg-gradient-to-t from-gray-900 via-gray-900 to-transparent">
      <div className="relative flex items-end gap-2 bg-gray-800 p-2 rounded-xl border border-gray-700 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all shadow-lg">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Message Lyra..."
          rows={1}
          disabled={disabled}
          className="w-full bg-transparent text-gray-100 placeholder-gray-400 p-3 resize-none focus:outline-none max-h-[200px] overflow-y-auto scrollbar-hide font-sans text-base"
        />
        <button
          onClick={() => handleSubmit()}
          disabled={!input.trim() || disabled}
          className={`p-3 rounded-lg flex-shrink-0 transition-all duration-200 ${
            input.trim() && !disabled
              ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-md'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isThinking ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
        </button>
      </div>
      <div className="text-center mt-2 text-xs text-gray-500">
        Lyra can make mistakes. Consider checking important information.
      </div>
    </div>
  );
};

export default InputArea;
