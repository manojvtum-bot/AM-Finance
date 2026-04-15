import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Mic, 
  Volume2, 
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Zap,
  MessageSquare
} from 'lucide-react';
import { chatWithAssistant } from '../services/gemini';
import { cn } from '../lib/utils';

export default function Chatbot({ userProfile }: { userProfile: any }) {
  const [messages, setMessages] = useState<any[]>([
    { 
      role: 'assistant', 
      content: `Hello **${userProfile?.displayName?.split(' ')[0] || 'User'}**! I'm AM Assistant, your AI financial advisor. How can I help you today?`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: FormEvent) => {
    e?.preventDefault();
    handleSendWithText(input);
  };

  const handleSendWithText = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage = text;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage, timestamp: new Date() }]);
    setLoading(true);

    try {
      const response = await chatWithAssistant(userMessage, userProfile);
      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date() }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error. Please try again.", timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    { label: "Negotiate my loan terms", icon: MessageSquare },
    { label: "Simulate a new loan scenario", icon: TrendingUp },
    { label: "Check loan eligibility", icon: ShieldCheck },
    { label: "How to boost credit score?", icon: TrendingUp },
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Bot className="text-white w-7 h-7" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              AM Assistant
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            </h3>
            <p className="text-slate-500 text-sm">Always active • AI Financial Advisor</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400">
            <Volume2 className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400">
            <Mic className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={cn(
              "flex items-start gap-4 max-w-[85%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg",
              msg.role === 'assistant' ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-400"
            )}>
              {msg.role === 'assistant' ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
            </div>
            <div className={cn(
              "p-4 rounded-2xl text-sm leading-relaxed shadow-xl",
              msg.role === 'assistant' 
                ? "bg-slate-800 text-slate-100 border border-slate-700 prose prose-invert prose-sm max-w-none" 
                : "bg-blue-600 text-white"
            )}>
              <Markdown>{msg.content}</Markdown>
              <p className={cn(
                "text-[10px] mt-2 opacity-50",
                msg.role === 'user' ? "text-right" : ""
              )}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Bot className="text-white w-6 h-6" />
            </div>
            <div className="bg-slate-800 border border-slate-700 p-4 rounded-2xl flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
              <span className="text-sm text-slate-400">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-slate-900/80 border-t border-slate-800">
        {messages.length === 1 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {suggestions.map((s) => (
              <button
                key={s.label}
                onClick={() => {
                  setInput(s.label);
                  const fakeEvent = { preventDefault: () => {} } as FormEvent;
                  // We need to use the label directly because setInput is async
                  handleSendWithText(s.label);
                }}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full text-xs font-medium text-slate-300 transition-all flex items-center gap-2"
              >
                <s.icon className="w-3 h-3 text-blue-500" />
                {s.label}
              </button>
            ))}
          </div>
        )}
        
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about your finances..."
            className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 pl-6 pr-16 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-inner"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white rounded-xl transition-all shadow-lg shadow-blue-600/20"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        <p className="text-[10px] text-slate-600 text-center mt-4 flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" />
          Powered by AM Intelligence • Multi-language support enabled
        </p>
      </div>
    </div>
  );
}
