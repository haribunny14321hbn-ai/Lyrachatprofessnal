import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Sidebar from './components/Sidebar';
import InputArea from './components/InputArea';
import MessageBubble from './components/MessageBubble';
import { streamGeminiResponse, generateTitle } from './services/geminiService';
import { Message, ChatSession } from './types';
import { Sparkles, Menu } from 'lucide-react';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('lyra-sessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSessions(parsed);
        if (parsed.length > 0) {
          setCurrentSessionId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to parse sessions", e);
      }
    } else {
      createNewSession();
    }
  }, []);

  // Save to local storage whenever sessions change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('lyra-sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  const currentSession = sessions.find(s => s.id === currentSessionId);
  const messages = currentSession?.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      updatedAt: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const deleteSession = (id: string) => {
    const newSessions = sessions.filter(s => s.id !== id);
    setSessions(newSessions);
    localStorage.setItem('lyra-sessions', JSON.stringify(newSessions));
    
    if (currentSessionId === id) {
      if (newSessions.length > 0) {
        setCurrentSessionId(newSessions[0].id);
      } else {
        createNewSession();
      }
    }
  };

  const updateSessionMessages = (sessionId: string, newMessages: Message[]) => {
    setSessions(prev => prev.map(session => {
      if (session.id === sessionId) {
        return { ...session, messages: newMessages, updatedAt: Date.now() };
      }
      return session;
    }));
  };

  const updateSessionTitle = (sessionId: string, title: string) => {
    setSessions(prev => prev.map(session => {
      if (session.id === sessionId) {
        return { ...session, title };
      }
      return session;
    }));
  };

  const handleSendMessage = async (text: string) => {
    if (!currentSessionId) return;

    const userMsg: Message = {
      id: uuidv4(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };

    // Optimistic update
    const activeSessionId = currentSessionId; // Capture ID in closure
    const currentMessages = sessions.find(s => s.id === activeSessionId)?.messages || [];
    const updatedMessages = [...currentMessages, userMsg];
    
    updateSessionMessages(activeSessionId, updatedMessages);
    setIsThinking(true);

    // Auto-generate title for first message
    if (currentMessages.length === 0) {
       generateTitle(text).then(title => {
         updateSessionTitle(activeSessionId, title);
       });
    }

    try {
      const modelMsgId = uuidv4();
      const modelMsgPlaceholder: Message = {
        id: modelMsgId,
        role: 'model',
        content: '',
        timestamp: Date.now()
      };
      
      let finalContent = '';
      
      // Add empty model message to start streaming into
      updateSessionMessages(activeSessionId, [...updatedMessages, modelMsgPlaceholder]);

      const stream = streamGeminiResponse(currentMessages, text); // Send history excluding current user msg (handled inside service logic usually, but here we pass previous)
      
      for await (const chunk of stream) {
        finalContent += chunk;
        
        // Update the last message (model's) with new content
        setSessions(prev => prev.map(session => {
          if (session.id === activeSessionId) {
            const msgs = [...session.messages];
            const lastMsg = msgs[msgs.length - 1];
            if (lastMsg && lastMsg.role === 'model') {
                msgs[msgs.length - 1] = { ...lastMsg, content: finalContent };
            }
            return { ...session, messages: msgs };
          }
          return session;
        }));
      }

    } catch (error) {
      console.error("Chat error:", error);
      const errorMsg: Message = {
        id: uuidv4(),
        role: 'model',
        content: "I'm sorry, I encountered an error connecting to the stars. Please try again.",
        timestamp: Date.now(),
        isError: true
      };
      updateSessionMessages(activeSessionId, [...updatedMessages, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-900 text-gray-100 overflow-hidden font-sans">
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={setCurrentSessionId}
        onNewChat={createNewSession}
        onDeleteSession={deleteSession}
      />

      <div className="flex-1 flex flex-col h-full relative min-w-0">
        {/* Header */}
        <header className="h-14 border-b border-gray-800 flex items-center justify-between px-4 bg-gray-900/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-2">
            {!isSidebarOpen && (
              <button onClick={() => setIsSidebarOpen(true)} className="md:hidden mr-2 p-2 text-gray-400">
                <Menu size={20} />
              </button>
            )}
            <span className="font-semibold text-lg tracking-tight flex items-center gap-2">
              <span className="text-indigo-500"><Sparkles size={18} fill="currentColor" /></span>
              Lyra <span className="text-gray-500 font-light text-sm bg-gray-800 px-2 py-0.5 rounded-full border border-gray-700">Gemini 2.5 Flash</span>
            </span>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">
            {currentSession?.title}
          </div>
        </header>

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent p-4 md:p-6 w-full max-w-5xl mx-auto">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
              <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/10 ring-1 ring-gray-700">
                <Sparkles size={40} className="text-indigo-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">How can I help you today?</h2>
              <p className="text-gray-400 max-w-md">
                I'm Lyra, an advanced AI. Ask me about code, creative writing, analysis, or anything on your mind.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8 w-full max-w-2xl">
                {["Explain quantum computing", "Write a Python script for scraping", "Debug a React component", "Write a haiku about space"].map((suggestion) => (
                   <button 
                     key={suggestion}
                     onClick={() => handleSendMessage(suggestion)}
                     className="p-4 bg-gray-800/50 hover:bg-gray-800 border border-gray-700 rounded-xl text-left text-sm text-gray-300 hover:text-white transition-all hover:shadow-lg hover:border-gray-600"
                   >
                     {suggestion}
                   </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-4">
              {messages.map((msg, index) => (
                <MessageBubble 
                  key={msg.id} 
                  message={msg} 
                  isLast={index === messages.length - 1} 
                />
              ))}
              {isThinking && (
                 <div className="flex justify-start w-full">
                    <div className="flex gap-3 max-w-[80%]">
                       <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center">
                          <Sparkles size={18} className="text-white" />
                       </div>
                       <div className="bg-gray-800 border border-gray-700 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
                          <div className="w-2 h-2 bg-gray-500 rounded-full typing-dot"></div>
                          <div className="w-2 h-2 bg-gray-500 rounded-full typing-dot"></div>
                          <div className="w-2 h-2 bg-gray-500 rounded-full typing-dot"></div>
                       </div>
                    </div>
                 </div>
              )}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </main>

        {/* Input Area */}
        <div className="z-20">
          <InputArea 
            onSend={handleSendMessage} 
            disabled={isThinking} 
            isThinking={isThinking} 
          />
        </div>
      </div>
    </div>
  );
};

export default App;