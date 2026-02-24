"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Avatar } from "@/components/ui/Avatar";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { ArrowLeft, Send, ChevronDown, Sparkles } from "lucide-react";

interface ChatAreaProps {
  currentUserId: string;
  currentUserName: string;
  conversationId: Id<"conversations"> | null;
  onBack: () => void;
}

const CHAT_BG_PATTERN = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23a0afd8' fill-opacity='0.25'%3E%3Ccircle cx='7' cy='7' r='1.5'/%3E%3Ccircle cx='27' cy='7' r='1.5'/%3E%3Ccircle cx='47' cy='7' r='1.5'/%3E%3Ccircle cx='7' cy='27' r='1.5'/%3E%3Ccircle cx='27' cy='27' r='1.5'/%3E%3Ccircle cx='47' cy='27' r='1.5'/%3E%3Ccircle cx='7' cy='47' r='1.5'/%3E%3Ccircle cx='27' cy='47' r='1.5'/%3E%3Ccircle cx='47' cy='47' r='1.5'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`;

export function ChatArea({ currentUserId, currentUserName, conversationId, onBack }: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isUserScrolled = useRef(false);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

  const conversation = useQuery(api.conversations.getConversation, conversationId ? { conversationId } : "skip");
  const messages = useQuery(api.messages.getMessages, conversationId ? { conversationId } : "skip");
  const otherId = conversation?.participantIds.find((id) => id !== currentUserId);
  const otherUser = useQuery(api.users.getUserByClerkId, otherId ? { clerkId: otherId } : "skip");
  const presenceData = useQuery(api.presence.getPresenceForUsers, otherId ? { userIds: [otherId] } : "skip");
  const typingUsers = useQuery(api.typing.getTypingUsers, conversationId ? { conversationId, currentUserId } : "skip");
  const typingUserData = useQuery(api.users.getUsersByClerkIds, typingUsers?.length ? { clerkIds: typingUsers } : "skip");

  const sendMessage = useMutation(api.messages.sendMessage);
  const markRead = useMutation(api.messages.markConversationRead);
  const setTyping = useMutation(api.typing.setTyping);

  const isOtherOnline = otherId ? presenceData?.[otherId] : false;

  const scrollToBottom = useCallback((force = false) => {
    const el = scrollRef.current;
    if (!el) return;
    if (force || !isUserScrolled.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages?.length, scrollToBottom]);

  useEffect(() => {
    if (conversationId && currentUserId) {
      markRead({ userId: currentUserId, conversationId });
    }
  }, [conversationId, currentUserId, markRead]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight;
    isUserScrolled.current = dist > 100;
    setShowScrollBtn(dist > 200);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || !conversationId) return;
    setInput("");
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    setTyping({ conversationId, userId: currentUserId, isTyping: false });
    await sendMessage({ conversationId, senderId: currentUserId, content: text });
    markRead({ userId: currentUserId, conversationId });
    isUserScrolled.current = false;
    setTimeout(() => scrollToBottom(true), 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (!conversationId) return;
    setTyping({ conversationId, userId: currentUserId, isTyping: true });
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      setTyping({ conversationId, userId: currentUserId, isTyping: false });
    }, 2000);
  };

  if (!conversationId) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center text-center px-8"
        style={{ backgroundColor: "#D8E0F5", backgroundImage: CHAT_BG_PATTERN }}
      >
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center mb-5 border border-[#E2E8F8]"
          style={{ background: "rgba(255,255,255,0.85)", boxShadow: "0 4px 20px rgba(99,102,241,0.10)" }}>
          <Sparkles size={34} style={{ color: "#FF5C5C" }} />
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: "#0F1535" }}>Welcome to Echo!</h2>
        <p className="text-base leading-relaxed max-w-xs" style={{ color: "#5A6490" }}>
          Select a conversation, or go to{" "}
          <span className="font-semibold" style={{ color: "#00D4FF" }}>People</span>{" "}
          to start chatting.
        </p>
        <div className="mt-6 flex gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF5C5C] animate-bounce" style={{ animationDelay: "0ms" }} />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFD166] animate-bounce" style={{ animationDelay: "150ms" }} />
          <div className="w-2.5 h-2.5 rounded-full bg-[#00D4FF] animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E2E8F8] flex-shrink-0"
        style={{ background: "#FFFFFF", boxShadow: "0 2px 12px rgba(99,102,241,0.08)" }}>
        <button onClick={onBack}
          className="md:hidden p-2 -ml-1 rounded-xl transition-all"
          style={{ color: "#5A6490" }}
          onMouseEnter={e => e.currentTarget.style.background = "#F0F4FF"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >
          <ArrowLeft size={20} />
        </button>

        {otherUser ? (
          <div className="flex items-center gap-3 flex-1">
            <Avatar name={otherUser.name} imageUrl={otherUser.imageUrl} size="md" isOnline={isOtherOnline ?? false} />
            <div>
              <p className="text-base font-bold" style={{ color: "#0F1535" }}>{otherUser.name}</p>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: isOtherOnline ? "#00E5A0" : "#C8D3F0" }} />
                <p className="text-xs font-semibold" style={{ color: isOtherOnline ? "#00C48C" : "#9BA5C9" }}>
                  {isOtherOnline ? "Online now" : "Offline"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 animate-pulse">
            <div className="w-11 h-11 rounded-2xl" style={{ background: "#E2E8F8" }} />
            <div className="space-y-2">
              <div className="w-28 h-3.5 rounded-full" style={{ background: "#E2E8F8" }} />
              <div className="w-16 h-2.5 rounded-full" style={{ background: "#E2E8F8" }} />
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-6 py-5 space-y-2"
        style={{ backgroundColor: "#D8E0F5", backgroundImage: CHAT_BG_PATTERN }}
      >
        {!messages && (
          <div className="space-y-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"} animate-pulse`}>
                <div className={`h-12 rounded-2xl ${i % 2 === 0 ? "w-56" : "w-40"}`} style={{ background: "rgba(255,255,255,0.7)" }} />
              </div>
            ))}
          </div>
        )}

        {messages?.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-20">
            <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-4"
              style={{ background: "rgba(255,255,255,0.85)", boxShadow: "0 4px 16px rgba(99,102,241,0.12)" }}>
              <Send size={22} style={{ color: "#FF5C5C" }} />
            </div>
            <p className="font-bold text-lg" style={{ color: "#0F1535" }}>No messages yet</p>
            <p className="text-sm mt-1" style={{ color: "#9BA5C9" }}>Say hi to {otherUser?.name ?? "them"}! 👋</p>
          </div>
        )}

        {messages?.map((msg, i) => {
          const isOwn = msg.senderId === currentUserId;
          const prevMsg = messages[i - 1];
          const showAvatar = !isOwn && (!prevMsg || prevMsg.senderId !== msg.senderId);
          return (
            <MessageBubble
              key={msg._id}
              message={msg}
              isOwn={isOwn}
              showAvatar={showAvatar}
              otherUser={otherUser ?? undefined}
              currentUserId={currentUserId}
            />
          );
        })}

        {typingUsers && typingUsers.length > 0 && (
          <TypingIndicator userName={typingUserData?.[0]?.name ?? "Someone"} />
        )}
      </div>

      {/* Scroll button */}
      {showScrollBtn && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-10">
          <button
            onClick={() => { isUserScrolled.current = false; scrollToBottom(true); }}
            className="flex items-center gap-2 px-5 py-2.5 text-white text-sm font-bold rounded-full transition-all hover:-translate-y-0.5 fade-in"
            style={{ background: "linear-gradient(135deg, #FF5C5C, #FF8C42)", boxShadow: "0 4px 20px rgba(255,92,92,0.4)" }}
          >
            <ChevronDown size={15} /> New messages
          </button>
        </div>
      )}

      {/* Input */}
      <div className="px-5 py-4 border-t border-[#E2E8F8] flex-shrink-0" style={{ background: "#FFFFFF" }}>
        <div className="flex items-end gap-3">
          <textarea
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Say something ${otherUser?.name ?? "..."}  (Enter to send)`}
            rows={1}
            className="flex-1 px-5 py-3.5 rounded-2xl text-base outline-none resize-none transition-all"
            style={{
              background: "#F7F9FF",
              border: "1.5px solid #E2E8F8",
              color: "#0F1535",
              maxHeight: "140px",
              lineHeight: "1.6",
            }}
            onFocus={e => e.currentTarget.style.borderColor = "#FF5C5C"}
            onBlur={e => e.currentTarget.style.borderColor = "#E2E8F8"}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = Math.min(el.scrollHeight, 140) + "px";
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-4 rounded-2xl transition-all flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: input.trim() ? "linear-gradient(135deg, #FF5C5C, #FF8C42)" : "#E2E8F8",
              color: input.trim() ? "white" : "#9BA5C9",
              boxShadow: input.trim() ? "0 4px 16px rgba(255,92,92,0.4)" : "none",
            }}
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-center text-xs mt-2.5" style={{ color: "#C8D3F0" }}>
          <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: "#F0F4FF", border: "1px solid #E2E8F8", color: "#9BA5C9" }}>Enter</kbd>
          {" "}to send ·{" "}
          <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: "#F0F4FF", border: "1px solid #E2E8F8", color: "#9BA5C9" }}>Shift+Enter</kbd>
          {" "}for new line
        </p>
      </div>
    </div>
  );
}