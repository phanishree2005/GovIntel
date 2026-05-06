import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Send, Sparkles, Bot, RefreshCw } from 'lucide-react';
import { useChatStore, useAuthStore } from '../store';
import { chatAPI } from '../services/api';
import SchemeCard from '../components/SchemeCard';
import clsx from 'clsx';

const INITIAL_SUGGESTIONS = [
  'I am a farmer looking for subsidies',
  'Show me education scholarships',
  'I need housing assistance',
  'I am an entrepreneur, income below 5 lakh',
  'Health schemes for women',
  'Skill development programs',
];

const TypingIndicator = () => (
  <div className="flex items-end gap-2 animate-fade-in">
    <div className="w-7 h-7 rounded-full bg-indigo flex items-center justify-center flex-shrink-0">
      <Bot size={14} className="text-white" />
    </div>
    <div className="bubble-bot flex items-center gap-1 py-3.5 px-5">
      {[0, 0.15, 0.3].map((delay, i) => (
        <div key={i} className="w-2 h-2 rounded-full bg-indigo-300 animate-typing"
          style={{ animationDelay: `${delay}s` }} />
      ))}
    </div>
  </div>
);

const UserBubble = ({ msg }) => {
  const { user } = useAuthStore();
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  return (
    <div className="flex items-end gap-2 justify-end animate-fade-in">
      <div className="flex flex-col items-end gap-1">
        <div className="bubble-user">{msg.text}</div>
        <span className="text-[10px] text-gray-400 mr-1">
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <div className="w-7 h-7 rounded-full bg-charcoal flex items-center justify-center flex-shrink-0 text-white text-[10px] font-bold">
        {initials}
      </div>
    </div>
  );
};

const BotMessage = ({ msg, onSuggestionClick }) => (
  <div className="flex items-start gap-2 animate-fade-in">
    <div className="w-7 h-7 rounded-full bg-indigo flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
      <Bot size={14} className="text-white" />
    </div>
    <div className="flex flex-col gap-2 max-w-lg">
      <div className="bubble-bot">
        <p className="text-sm leading-relaxed">{msg.text}</p>
      </div>

      {msg.schemes?.length > 0 && (
        <div className="grid gap-3 w-full">
          {msg.schemes.map(s => (
            <div key={s._id} className="animate-slide-up">
              <SchemeCard scheme={s} compact />
            </div>
          ))}
        </div>
      )}

      {msg.suggestions?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-1">
          {msg.suggestions.map((s, i) => (
            <button key={i} onClick={() => onSuggestionClick(s)}
              className="chip text-xs py-1.5 px-3 animate-fade-in"
              style={{ animationDelay: `${i * 0.05}s` }}>
              {s}
            </button>
          ))}
        </div>
      )}

      <span className="text-[10px] text-gray-400">
        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  </div>
);

export default function ChatPage() {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { messages, isLoading, sessionId, profile, addMessage, setLoading, setSessionId, updateProfile, clearChat } = useChatStore();
  const [showInitial, setShowInitial] = useState(messages.length === 0);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const chatMutation = useMutation({
    mutationFn: (data) => chatAPI.send(data),
    onMutate: () => setLoading(true),
    onSuccess: (res) => {
      const data = res.data.data;
      setLoading(false);
      if (data.sessionId) setSessionId(data.sessionId);
      if (data.profile) updateProfile(data.profile);

      addMessage({
        role: 'bot',
        text: data.message,
        schemes: data.schemes || [],
        suggestions: data.suggestions || [],
      });

      if (data.totalFound > 5) {
        setTimeout(() => navigate('/results', { state: { profile: data.profile } }), 500);
      }
    },
    onError: (err) => {
      setLoading(false);
      const msg = err.response?.data?.message || 'Something went wrong. Please try again.';
      toast.error(msg);
      addMessage({ role: 'bot', text: msg, schemes: [], suggestions: [] });
    },
  });

  const sendMessage = useCallback((text) => {
    if (!text.trim()) return;
    setShowInitial(false);
    addMessage({ role: 'user', text: text.trim() });
    setInput('');
    chatMutation.mutate({ message: text.trim(), sessionId, profile });
  }, [sessionId, profile, addMessage, chatMutation]);

  const handleSubmit = (e) => { e.preventDefault(); sendMessage(input); };
  const handleSuggestion = (s) => sendMessage(s);

  return (
    <div className="flex flex-col h-[calc(100vh-65px)]">
      {/* Chat header */}
      <div className="bg-white border-b border-gray-100 px-4 py-3.5">
        <div className="page-section flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo flex items-center justify-center shadow-sm">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-charcoal text-base leading-tight">GovIntel Assistant</h1>
              <p className="text-xs text-gray-500">Powered by AI · Rule-based matching</p>
            </div>
          </div>
          <button onClick={clearChat} className="btn-ghost text-xs gap-1.5 text-gray-500">
            <RefreshCw size={13} /> New chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
        <div className="page-section max-w-3xl">
          {showInitial && messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-indigo shadow-glow flex items-center justify-center mb-5">
                <Sparkles size={30} className="text-white" />
              </div>
              <h2 className="font-display text-2xl font-bold text-charcoal mb-2">
                Welcome to GovIntel Assistant
              </h2>
              <p className="text-gray-500 text-sm max-w-md mb-8 leading-relaxed">
                Tell me about yourself — your occupation, income, and state — and I'll find every government scheme you qualify for.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {INITIAL_SUGGESTIONS.map((s, i) => (
                  <button key={i} onClick={() => handleSuggestion(s)} className="chip">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            msg.role === 'user'
              ? <UserBubble key={msg.id || i} msg={msg} />
              : <BotMessage key={msg.id || i} msg={msg} onSuggestionClick={handleSuggestion} />
          ))}

          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-100 px-4 py-4">
        <div className="page-section max-w-3xl">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about government schemes... e.g. 'I'm a farmer with income below 2 lakh'"
              className="input flex-1 text-sm"
              disabled={isLoading}
              maxLength={1000}
            />
            <button type="submit" disabled={!input.trim() || isLoading}
              className="btn-primary px-4 py-3 flex-shrink-0">
              <Send size={17} />
            </button>
          </form>
          <p className="text-[11px] text-gray-400 mt-2 text-center">
            GovIntel uses AI for understanding + rule-based matching for accuracy
          </p>
        </div>
      </div>
    </div>
  );
}
