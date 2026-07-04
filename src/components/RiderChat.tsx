import React, { useEffect, useState, useRef } from "react";
import { Send, Smile, ShieldAlert } from "lucide-react";
import { ChatMessage, Order } from "../types";

interface RiderChatProps {
  order: Order;
  customerId: string;
  customerName: string;
}

export default function RiderChat({ order, customerId, customerName }: RiderChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load chat messages
  const loadMessages = async () => {
    try {
      const res = await fetch(`/api/chat?orderId=${order.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    }
  };

  // Poll for messages every 3 seconds to capture live rider replies
  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 3500);
    return () => clearInterval(interval);
  }, [order.id]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send message
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          senderId: customerId,
          senderName: customerName,
          senderRole: "customer",
          message: textToSend.trim(),
        }),
      });

      if (res.ok) {
        setNewMessage("");
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(newMessage);
  };

  // Quick reply chips
  const quickChips = [
    "Is my food sealed and safe?",
    "Please leave it at my doorstep.",
    "Call me when you arrive.",
    "Thanks for delivering safely! 👍",
  ];

  return (
    <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-white/60 dark:border-slate-800/60 rounded-3xl p-5 shadow-xs flex flex-col h-[340px] transition-colors duration-300">
      {/* Chat Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-9 h-9 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center text-sm font-black">
              🛵
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Chat with {order.deliveryPartner}
            </h4>
            <span className="text-[9px] font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
              SECURE TAMPER-PROOF ENCRYPTED
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md uppercase font-mono">
          <ShieldAlert className="w-3 h-3 text-emerald-500" />
          <span>Verified Rider</span>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-slate-200">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <span className="text-xl">💬</span>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1 max-w-[200px]">
              No messages yet. Ask {order.deliveryPartner} about safety packaging or drop-off guidelines!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === customerId;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs font-medium leading-relaxed shadow-xs ${
                    isMe
                      ? "bg-emerald-600 text-white rounded-br-xs"
                      : "bg-white/80 dark:bg-slate-800/85 text-slate-800 dark:text-slate-100 border border-slate-100 dark:border-slate-800 rounded-bl-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.message}</p>
                </div>
                <span className="text-[8px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5 px-1 font-mono">
                  {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Reply Chips */}
      <div className="flex gap-1.5 overflow-x-auto py-2 no-scrollbar border-t border-slate-100 dark:border-slate-800/80">
        {quickChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(chip)}
            disabled={sending}
            className="shrink-0 text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-slate-700/60 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700/60 px-2.5 py-1.5 rounded-full transition cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Message Input Box */}
      <form onSubmit={handleSubmit} className="flex gap-2 pt-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type message to rider..."
          className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-500/50"
        />
        <button
          type="submit"
          disabled={!newMessage.trim() || sending}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
