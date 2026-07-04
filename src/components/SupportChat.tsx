import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, ShieldCheck, Sparkles } from "lucide-react";
import { ChatMessage, User } from "../types";

interface SupportChatProps {
  currentUser: User;
}

export default function SupportChat({ currentUser }: SupportChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch support messages
  const loadMessages = async () => {
    try {
      const res = await fetch("/api/chat?orderId=support");
      if (res.ok) {
        const data = await res.json();
        const newMsgs = data.messages || [];
        setMessages(newMsgs);
        
        // If chat is closed and we have more messages, mark unread
        if (!isOpen && newMsgs.length > 0 && messages.length > 0) {
          const diff = newMsgs.length - messages.length;
          if (diff > 0) {
            setUnreadCount((prev) => prev + diff);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load support messages:", err);
    }
  };

  // Poll for messages
  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 4000);
    return () => clearInterval(interval);
  }, [isOpen]);

  // Scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Send support message
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || sending) return;

    setSending(true);
    // Add optimistic message
    const optimisticMsg: ChatMessage = {
      id: "optimistic_" + Date.now(),
      orderId: "support",
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      message: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);
    setInputMsg("");

    try {
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: "support",
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderRole: currentUser.role,
          message: text.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to send support message:", err);
    } finally {
      setSending(false);
    }
  };

  const handleSuggestClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const toggleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0);
    }
  };

  const suggestions = [
    "How is the Safety Score calculated?",
    "Explain FSSAI Verification",
    "How do I file a hygiene complaint?",
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Expanded Chat Box */}
      {isOpen && (
        <div className="w-[360px] max-w-[calc(100vw-2rem)] h-[500px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col mb-4 overflow-hidden transition-all duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 p-4 text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-white/20 rounded-xl">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-tight">TrustBite AI Safety Specialist</h3>
                <span className="block text-[9px] font-mono font-bold text-emerald-100 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-200 animate-pulse" />
                  <span>GEMINI-3.5 POWERED AGENT</span>
                </span>
              </div>
            </div>
            <button
              onClick={toggleOpen}
              className="p-1 text-emerald-100 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Message History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/20">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
                <div className="w-12 h-12 bg-emerald-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-xl">
                  🤖
                </div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Welcome to Safety Support!</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 max-w-[220px]">
                  Hi, I'm the official Food Hygiene specialist. Ask me anything about score metrics, kitchen audits, or compliance checks.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                const isSystem = msg.senderId === "support_ai";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs font-medium leading-relaxed shadow-xs ${
                        isMe
                          ? "bg-emerald-600 text-white rounded-br-xs"
                          : isSystem
                          ? "bg-emerald-500/10 dark:bg-emerald-500/5 text-slate-800 dark:text-slate-100 border border-emerald-500/20 rounded-bl-xs"
                          : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-bl-xs"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.message}</p>
                    </div>
                    <span className="text-[8px] text-slate-400 dark:text-slate-500 mt-0.5 px-1 font-mono">
                      {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions */}
          {messages.length < 5 && (
            <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/80">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 font-mono">
                💡 Suggested Topics
              </span>
              <div className="flex flex-col gap-1.5">
                {suggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestClick(suggestion)}
                    className="text-left text-[10px] font-bold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-slate-800 border border-slate-150 dark:border-slate-800 px-3 py-1.5 rounded-xl transition-all cursor-pointer truncate"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Send Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputMsg);
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-2"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Ask about food safety metrics..."
              className="flex-1 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500/50"
            />
            <button
              type="submit"
              disabled={!inputMsg.trim() || sending}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white p-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Chat Bubble Button */}
      <button
        onClick={toggleOpen}
        className="relative bg-emerald-600 hover:bg-emerald-700 hover:scale-105 active:scale-95 text-white p-4 rounded-full shadow-2xl transition-all cursor-pointer z-50 flex items-center justify-center border border-white/20"
        title="TrustBite AI Safety Help Chat"
      >
        <MessageSquare className="w-6 h-6 animate-pulse-slow" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white ring-2 ring-white animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
