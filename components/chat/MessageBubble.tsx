"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Avatar } from "@/components/ui/Avatar";
import { formatMessageTime } from "@/lib/utils";
import { Trash2, Smile } from "lucide-react";

const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢"];

interface Message {
  _id: Id<"messages">;
  senderId: string;
  content: string;
  createdAt: number;
  isDeleted?: boolean;
  reactions?: Array<{ emoji: string; userIds: string[] }>;
}

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
  otherUser?: { name: string; imageUrl?: string };
  currentUserId: string;
}

export function MessageBubble({ message, isOwn, showAvatar, otherUser, currentUserId }: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const deleteMessage = useMutation(api.messages.deleteMessage);
  const toggleReaction = useMutation(api.messages.toggleReaction);

  const handleDelete = () => deleteMessage({ messageId: message._id, userId: currentUserId });
  const handleReaction = (emoji: string) => {
    toggleReaction({ messageId: message._id, userId: currentUserId, emoji });
    setShowEmojiPicker(false);
  };

  const reactions = message.reactions?.filter((r) => r.userIds.length > 0) ?? [];

  return (
    <div
      className={`flex items-end gap-2 group msg-in ${isOwn ? "flex-row-reverse" : "flex-row"}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowEmojiPicker(false); }}
    >
      {/* Avatar slot */}
      <div className="w-9 flex-shrink-0 mb-5">
        {!isOwn && showAvatar && otherUser && (
          <Avatar name={otherUser.name} imageUrl={otherUser.imageUrl} size="sm" />
        )}
      </div>

      <div className={`flex flex-col max-w-[65%] ${isOwn ? "items-end" : "items-start"}`}>
        {/* Bubble */}
        <div
          className="px-4 py-3 rounded-2xl text-[15px] leading-relaxed font-medium"
          style={
            message.isDeleted
              ? {
                  background: "rgba(255,255,255,0.6)",
                  color: "#9BA5C9",
                  border: "1.5px solid #E2E8F8",
                  borderRadius: "16px",
                  fontStyle: "italic",
                }
              : isOwn
              ? {
                  background: "linear-gradient(135deg, #FF5C5C 0%, #FF8C42 100%)",
                  color: "#FFFFFF",
                  borderBottomRightRadius: "6px",
                  boxShadow: "0 4px 16px rgba(255,92,92,0.30)",
                }
              : {
                  background: "#FFFFFF",
                  color: "#0F1535",
                  border: "1.5px solid #E2E8F8",
                  borderBottomLeftRadius: "6px",
                  boxShadow: "0 2px 10px rgba(99,102,241,0.10)",
                }
          }
        >
          {message.isDeleted ? (
            <span className="text-sm">This message was deleted</span>
          ) : (
            message.content
          )}
        </div>

        {/* Reactions */}
        {reactions.length > 0 && (
          <div className={`flex flex-wrap gap-1 mt-1.5 ${isOwn ? "justify-end" : "justify-start"}`}>
            {reactions.map((r) => {
              const hasReacted = r.userIds.includes(currentUserId);
              return (
                <button
                  key={r.emoji}
                  onClick={() => handleReaction(r.emoji)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-semibold transition-all"
                  style={{
                    border: hasReacted ? "2px solid rgba(255,92,92,0.4)" : "2px solid #E2E8F8",
                    background: hasReacted ? "rgba(255,92,92,0.08)" : "rgba(255,255,255,0.9)",
                    color: hasReacted ? "#FF5C5C" : "#5A6490",
                    transform: hasReacted ? "scale(1.08)" : "scale(1)",
                    boxShadow: "0 1px 4px rgba(99,102,241,0.08)",
                  }}
                >
                  {r.emoji} <span>{r.userIds.length}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Timestamp */}
        <span className="text-[11px] mt-1 px-1 font-medium" style={{ color: "#9BA5C9" }}>
          {formatMessageTime(message.createdAt)}
        </span>
      </div>

      {/* Action buttons */}
      {!message.isDeleted && (
        <div
          className={`flex items-center gap-1 mb-5 transition-all duration-150 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
          style={{ opacity: showActions ? 1 : 0, transform: showActions ? "scale(1)" : "scale(0.85)" }}
        >
          {/* Emoji */}
          <div className="relative">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-2 rounded-xl transition-all"
              style={{
                background: "rgba(255,255,255,0.95)",
                border: "1.5px solid #E2E8F8",
                color: "#9BA5C9",
                boxShadow: "0 2px 8px rgba(99,102,241,0.10)",
              }}
            >
              <Smile size={15} />
            </button>
            {showEmojiPicker && (
              <div
                className={`absolute bottom-10 z-20 flex gap-1 p-3 rounded-2xl ${isOwn ? "right-0" : "left-0"}`}
                style={{
                  background: "#FFFFFF",
                  border: "1.5px solid #E2E8F8",
                  boxShadow: "0 8px 32px rgba(99,102,241,0.18)",
                }}
              >
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(emoji)}
                    className="text-xl p-1.5 rounded-xl transition-all hover:scale-125"
                    onMouseEnter={e => e.currentTarget.style.background = "#F0F4FF"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Delete */}
          {isOwn && (
            <button
              onClick={handleDelete}
              className="p-2 rounded-xl transition-all"
              style={{
                background: "rgba(255,255,255,0.95)",
                border: "1.5px solid #E2E8F8",
                color: "#9BA5C9",
                boxShadow: "0 2px 8px rgba(99,102,241,0.10)",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = "#FF5C5C";
                e.currentTarget.style.borderColor = "#FFD5D5";
                e.currentTarget.style.background = "#FFF5F5";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = "#9BA5C9";
                e.currentTarget.style.borderColor = "#E2E8F8";
                e.currentTarget.style.background = "rgba(255,255,255,0.95)";
              }}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}