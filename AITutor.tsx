import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot } from 'lucide-react';
import { createChatSession } from '../services/geminiService';
import { ChatMessage, UserProfile } from '../types';
import { GenerateContentResponse } from '@google/genai';

interface AITutorProps {
  userProfile: UserProfile;
}

const AITutor: React.FC<AITutorProps> = ({ userProfile }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Ref for chat session to persist across renders
  const chatSession = useRef<any>(null);

  useEffect(() => {
    if (isOpen && !chatSession.current) {
      const instructions = `
        You are "Sparky", a friendly, enthusiastic AI science tutor for a student in ${userProfile.grade}.
        The student loves ${userProfile.interests.join(", ")}.
        Keep answers short, encouraging, and use simple language.
        Use analogies related to their interests.
      `;
      chatSession.current = createChatSession(instructions);
      
      // Initial greeting
      setMessages([{
        id: 'init',
        role: 'model',
        text: `Hi ${userProfile.name}! I'm Sparky. Ask me anything about science!`,
        timestamp: Date.now()
      }]);
    }
  }, [isOpen, userProfile]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession.current) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const resultStream = await chatSession.current.sendMessageStream({ message: input });
      
      let botResponseText = '';
      const botMsgId = (Date.now() + 1).toString();
      
      // Add empty bot message placeholder
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: Date.now()
      }]);

      for await (const chunk of resultStream) {
        const c = chunk as GenerateContentResponse;
        const text = c.text;
        if (text) {
          botResponseText += text;
          setMessages(prev => prev.map(msg => 
            msg.id === botMsgId ? { ...msg, text: botResponseText } : msg
          ));
        }
      }
    } catch (error) {
      console.error("Chat error", error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-spark-secondary hover:bg-violet-600 text-white p-4 rounded-full shadow-2xl transition-all hover:scale-110 z-40"
        >
          <MessageSquare size={28} />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 md:w-96 h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden z-40 border-2 border-spark-secondary">
          <div className="bg-spark-secondary p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <Bot />
              <span className="font-display font-bold text-lg">Sparky Tutor</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                  msg.role === 'user'
                    ? 'bg-spark-primary text-white ml-auto rounded-tr-none'
                    : 'bg-white text-gray-800 border border-gray-200 mr-auto rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {isTyping && (
               <div className="bg-white text-gray-400 text-xs p-2 rounded-xl w-fit animate-pulse">
                 Sparky is thinking...
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Sparky..."
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-spark-secondary"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="p-2 bg-spark-secondary text-white rounded-full hover:bg-violet-600 disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AITutor;
