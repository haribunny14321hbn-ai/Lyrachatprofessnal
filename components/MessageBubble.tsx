import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { User, Sparkles, Copy, Check } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isLast: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isLast }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] lg:max-w-[70%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-indigo-600' : 'bg-gradient-to-br from-fuchsia-500 to-purple-600'}`}>
          {isUser ? <User size={18} className="text-white" /> : <Sparkles size={18} className="text-white" />}
        </div>

        {/* Bubble Content */}
        <div className={`relative group min-w-[60px] p-4 rounded-2xl shadow-md ${
          isUser 
            ? 'bg-indigo-600 text-white rounded-tr-sm' 
            : 'bg-gray-800 border border-gray-700 text-gray-100 rounded-tl-sm'
        }`}>
           {!isUser && (
             <button 
                onClick={handleCopy}
                className="absolute top-2 right-2 p-1.5 rounded-md bg-gray-700/50 hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Copy message"
             >
               {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} className="text-gray-300" />}
             </button>
           )}

           {message.isError ? (
             <div className="text-red-400">
               <span className="font-bold">Error:</span> {message.content}
             </div>
           ) : (
             <div className={`prose prose-invert max-w-none ${isUser ? 'prose-p:text-white prose-headings:text-white' : ''}`}>
               <ReactMarkdown
                  components={{
                    code({node, inline, className, children, ...props}: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      return !inline && match ? (
                        <div className="rounded-md overflow-hidden my-2">
                           <div className="bg-gray-900 px-3 py-1 text-xs text-gray-400 border-b border-gray-700 flex justify-between">
                              <span>{match[1]}</span>
                           </div>
                           <SyntaxHighlighter
                             style={vscDarkPlus}
                             language={match[1]}
                             PreTag="div"
                             {...props}
                           >
                             {String(children).replace(/\n$/, '')}
                           </SyntaxHighlighter>
                        </div>
                      ) : (
                        <code className={`${className} bg-gray-700/50 px-1 py-0.5 rounded text-sm font-mono`} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
               >
                 {message.content}
               </ReactMarkdown>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
