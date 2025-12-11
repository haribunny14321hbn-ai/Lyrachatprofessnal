import React from 'react';
import { Plus, MessageSquare, Trash2, X, ChevronLeft, Menu } from 'lucide-react';
import { SidebarProps } from '../types';

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onToggle, 
  sessions, 
  currentSessionId, 
  onSelectSession, 
  onNewChat,
  onDeleteSession 
}) => {
  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onToggle}
      />

      {/* Sidebar Content */}
      <aside 
        className={`fixed md:static inset-y-0 left-0 z-50 w-[260px] bg-gray-900 flex flex-col border-r border-gray-800 transition-transform duration-300 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:w-0 md:opacity-0 md:overflow-hidden'
        }`}
      >
        <div className="p-3">
          <button 
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onToggle();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            <span className="font-medium">New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">History</div>
          {sessions.length === 0 ? (
            <div className="text-center text-gray-500 mt-10 text-sm italic">
              No chat history yet.
            </div>
          ) : (
            <div className="space-y-1">
              {sessions.map((session) => (
                <div 
                  key={session.id}
                  className={`group relative flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors ${
                    currentSessionId === session.id 
                      ? 'bg-gray-800 text-white' 
                      : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
                  }`}
                  onClick={() => {
                    onSelectSession(session.id);
                    if (window.innerWidth < 768) onToggle();
                  }}
                >
                  <MessageSquare size={16} />
                  <span className="truncate text-sm flex-1">{session.title}</span>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 hover:text-red-400 rounded transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User / Settings Footer (Mock) */}
        <div className="p-4 border-t border-gray-800">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold shadow-lg">
               User
             </div>
             <div className="flex-1 min-w-0">
               <div className="text-sm font-medium text-white truncate">Guest User</div>
               <div className="text-xs text-gray-500">Free Plan</div>
             </div>
           </div>
        </div>
      </aside>

      {/* Toggle Button for Mobile/Desktop */}
      <div className={`fixed top-4 left-4 z-30 transition-all ${isOpen ? 'md:hidden' : 'block'}`}>
        <button 
          onClick={onToggle}
          className="p-2 bg-gray-800 text-gray-200 rounded-lg hover:bg-gray-700 shadow-lg border border-gray-700"
        >
          <Menu size={20} />
        </button>
      </div>
    </>
  );
};

export default Sidebar;
