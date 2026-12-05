import React, { useState } from 'react';
import { MessageSquare, Send, X, Bot } from 'lucide-react';
import { aiApi } from '../../services/api';

const QUICK_PROMPTS = [
  'How do I report a pothole?',
  'Which department handles garbage?',
  'What does my complaint status mean?',
  'What is the status of my complaints?',
];

export default function CivicAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Namaste! I am the Nagar Drishti Civic Assistant. Ask me how to report an issue, which department handles a problem, or check your complaint status.',
    },
  ]);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || sending) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setInput('');
    setSending(true);

    try {
      const res = await aiApi.chat(query);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.data.reply,
          isDemo: res.data.isDemo,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Sorry, I encountered an error: ${err.message}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 left-5 z-[1100]">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-civic-600"
        >
          <MessageSquare className="h-4 w-4" />
          Civic AI Assistant
        </button>
      ) : (
        <div className="flex h-[460px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-navy-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-sky-400" />
              <div>
                <p className="text-sm font-bold leading-tight">Civic Assistant</p>
                <p className="text-[10px] text-slate-300">Nagar Drishti Helpdesk</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-300 hover:bg-navy-800 hover:text-white"
              aria-label="Close Civic Assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-xl px-3 py-2 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-civic-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="text-xs italic text-slate-400">Thinking...</div>
            )}
          </div>

          <div className="flex flex-wrap gap-1 border-t border-slate-100 bg-slate-50 px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 hover:border-civic-300 hover:text-civic-700"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-slate-200 p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about reporting, status, depts..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-civic-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="rounded-lg bg-civic-600 p-2 text-white hover:bg-civic-700 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
