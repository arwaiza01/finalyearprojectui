import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Sparkles, Bot, User as UserIcon } from 'lucide-react';
import { getChatResponse, quickReplies, ChatResponse } from '../lib/chatbot';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';

type Msg = { id: number; role: 'user' | 'assistant'; content: string; cars?: any[] };

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { id: 0, role: 'assistant', content: "Hi! I'm VCS Assistant. Ask me about cars, mechanics, prices, features, or comparisons. Try: 'SUV under 50 lakh' or 'Best family car'." },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  const persist = async (role: 'user' | 'assistant', content: string) => {
    if (!user) return;
    await supabase.from('chat_messages').insert({ user_id: user.id, role, content });
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content) return;
    const userMsg: Msg = { id: Date.now(), role: 'user', content };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setTyping(true);
    await persist('user', content);

    let res: ChatResponse;
    try {
      res = await getChatResponse(content);
    } catch {
      res = { reply: 'Sorry, something went wrong. Please try again.' };
    }

    // Simulate typing for natural feel
    await new Promise((r) => setTimeout(r, 500));
    setTyping(false);
    setMessages((m) => [...m, { id: Date.now() + 1, role: 'assistant', content: res.reply, cars: res.carSuggestions }]);
    await persist('assistant', res.reply);

    if (res.action?.type === 'navigate') {
      setTimeout(() => navigate(res.action!.path), 800);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 left-6 z-50 bg-brand-600 hover:bg-brand-700 text-white p-4 rounded-full shadow-xl shadow-brand-600/40 flex items-center gap-2"
        aria-label="Open chat"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && <span className="hidden sm:inline font-medium">Ask AI</span>}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 left-6 z-50 w-[calc(100vw-3rem)] sm:w-96 h-[32rem] card flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="bg-gradient-to-r from-brand-600 to-brand-700 text-white p-4 flex items-center gap-2">
              <Sparkles size={18} />
              <div>
                <p className="font-display font-semibold">VCS AI Assistant</p>
                <p className="text-xs text-white/80">Online · Rule-based + AI</p>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-950">
              {messages.map((m) => (
                <div key={m.id} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && <div className="bg-brand-600 text-white rounded-full p-1.5 h-7 w-7 flex items-center justify-center shrink-0"><Bot size={14} /></div>}
                  <div className={`max-w-[80%] ${m.role === 'user' ? 'bg-accent-600 text-white' : 'bg-white dark:bg-gray-800'} rounded-2xl px-3 py-2 text-sm whitespace-pre-line`}>
                    {m.content}
                    {m.cars && m.cars.length > 0 && (
                      <div className="mt-2 space-y-1.5">
                        {m.cars.slice(0, 3).map((c) => (
                          <button
                            key={c.id}
                            onClick={() => navigate(`/cars/${c.id}`)}
                            className="block w-full text-left bg-gray-100 dark:bg-gray-700 rounded-lg p-1.5 hover:bg-gray-200 dark:hover:bg-gray-600"
                          >
                            <span className="text-xs font-medium">{c.brand} {c.model}</span>
                            <span className="block text-[10px] opacity-70">Rs {(c.price / 100000).toFixed(1)} Lakh</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {m.role === 'user' && <div className="bg-accent-600 text-white rounded-full p-1.5 h-7 w-7 flex items-center justify-center shrink-0"><UserIcon size={14} /></div>}
                </div>
              ))}
              {typing && (
                <div className="flex gap-2 justify-start">
                  <div className="bg-brand-600 text-white rounded-full p-1.5 h-7 w-7 flex items-center justify-center"><Bot size={14} /></div>
                  <div className="bg-white dark:bg-gray-800 rounded-2xl px-3 py-3 text-sm">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-3 pt-2 flex gap-1.5 overflow-x-auto pb-1 bg-gray-50 dark:bg-gray-950">
              {quickReplies.map((q) => (
                <button key={q} onClick={() => send(q)} className="badge bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 whitespace-nowrap shrink-0 hover:bg-brand-100">
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="p-3 border-t border-gray-100 dark:border-gray-800 flex gap-2 bg-white dark:bg-gray-900"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about cars, mechanics, prices..."
                className="input text-sm py-2"
              />
              <button type="submit" className="btn-primary p-2.5" aria-label="Send">
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
