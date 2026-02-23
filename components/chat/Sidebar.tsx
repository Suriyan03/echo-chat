"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { useClerk, useUser } from "@clerk/nextjs";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Avatar } from "@/components/ui/Avatar";
import { formatSidebarTime } from "@/lib/utils";
import { Search, MessageSquarePlus, LogOut, Users, MessagesSquare, Sparkles } from "lucide-react";

interface SidebarProps {
  currentUserId: string;
  activeConversationId: Id<"conversations"> | null;
  onSelectConversation: (id: Id<"conversations">) => void;
}

type Tab = "chats" | "people";

export function Sidebar({ currentUserId, activeConversationId, onSelectConversation }: SidebarProps) {
  const [tab, setTab] = useState<Tab>("chats");
  const [search, setSearch] = useState("");
  const { signOut } = useClerk();
  const { user } = useUser();

  const conversations = useQuery(api.conversations.getConversationsForUser, { userId: currentUserId });
  const users = useQuery(api.users.getAllUsers, { currentClerkId: currentUserId, search });
  const getOrCreate = useMutation(api.conversations.getOrCreateConversation);

  const allParticipantIds = conversations
    ? Array.from(new Set(conversations.flatMap((c) => c.participantIds))).filter((id) => id !== currentUserId)
    : [];

  const participantUsers = useQuery(
    api.users.getUsersByClerkIds,
    allParticipantIds.length > 0 ? { clerkIds: allParticipantIds } : "skip"
  );

  const presenceMap = useQuery(
    api.presence.getPresenceForUsers,
    allParticipantIds.length > 0 ? { userIds: allParticipantIds } : "skip"
  );

  const userPresenceMap = useQuery(
    api.presence.getPresenceForUsers,
    users ? { userIds: users.map((u) => u.clerkId) } : "skip"
  );

  const getUserInfo = (clerkId: string) => participantUsers?.find((u) => u.clerkId === clerkId);

  const handleUserClick = async (otherUserId: string) => {
    const convoId = await getOrCreate({ currentUserId, otherUserId });
    onSelectConversation(convoId);
    setTab("chats");
    setSearch("");
  };

  const totalUnread = conversations?.reduce((a, c) => a + c.unreadCount, 0) ?? 0;

  return (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F8]">

      {/* ── Header ── */}
      <div className="p-4 border-b border-[#E2E8F8]" style={{ background: "linear-gradient(135deg, rgba(255,92,92,0.04) 0%, rgba(0,212,255,0.04) 100%)" }}>

        {/* Logo row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #FF5C5C, #FF8C42)", boxShadow: "0 4px 16px rgba(255,92,92,0.35)" }}>
              <svg width="18" height="18" viewBox="0 0 28 28" fill="none">
                <path d="M4 7C4 5.34 5.34 4 7 4H21C22.66 4 24 5.34 24 7V17C24 18.66 22.66 20 21 20H15L9 24V20H7C5.34 20 4 18.66 4 17V7Z" fill="white"/>
                <circle cx="10" cy="13" r="1.5" fill="white" fillOpacity="0.6"/>
                <circle cx="14" cy="13" r="1.5" fill="white"/>
                <circle cx="18" cy="13" r="1.5" fill="white" fillOpacity="0.6"/>
              </svg>
            </div>
            <div>
              <span className="font-bold text-base gradient-text">Echo</span>
              {user && <p className="text-[11px] text-[#9BA5C9] leading-none mt-0.5">{user.firstName ?? user.username}</p>}
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="p-2 rounded-xl text-[#9BA5C9] transition-all"
            style={{ background: "transparent" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#FFF0F0"; e.currentTarget.style.color = "#FF5C5C"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#9BA5C9"; }}
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 p-1 rounded-2xl border border-[#E2E8F8]" style={{ background: "#F7F9FF" }}>
          <button
            onClick={() => setTab("chats")}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all"
            style={tab === "chats"
              ? { background: "linear-gradient(135deg, #FF5C5C, #FF8C42)", color: "white", boxShadow: "0 4px 16px rgba(255,92,92,0.3)" }
              : { background: "transparent", color: "#5A6490" }
            }
          >
            <MessagesSquare size={13} />
            Chats
            {totalUnread > 0 && (
              <span className="rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold"
                style={tab === "chats" ? { background: "rgba(255,255,255,0.3)", color: "white" } : { background: "#FF5C5C", color: "white" }}>
                {totalUnread}
              </span>
            )}
          </button>
          <button
            onClick={() => { setTab("people"); setSearch(""); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all"
            style={tab === "people"
              ? { background: "linear-gradient(135deg, #00D4FF, #00E5A0)", color: "white", boxShadow: "0 4px 16px rgba(0,212,255,0.3)" }
              : { background: "transparent", color: "#5A6490" }
            }
          >
            <Users size={13} />
            People
          </button>
        </div>
      </div>

      {/* ── Search ── */}
      <div className="px-4 py-3 border-b border-[#E2E8F8]">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#9BA5C9" }} />
          <input
            type="text"
            placeholder={tab === "chats" ? "Search conversations..." : "Find people..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
            style={{ background: "#F7F9FF", border: "1.5px solid #E2E8F8", color: "#0F1535" }}
            onFocus={e => e.currentTarget.style.borderColor = "#FF5C5C"}
            onBlur={e => e.currentTarget.style.borderColor = "#E2E8F8"}
          />
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto" style={{ background: "#FAFBFF" }}>

        {/* ── CHATS TAB ── */}
        {tab === "chats" && (
          <>
            {/* Skeleton */}
            {!conversations && (
              <div className="p-3 space-y-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-2xl animate-pulse">
                    <div className="w-11 h-11 rounded-2xl flex-shrink-0" style={{ background: "#E2E8F8" }} />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 rounded-full w-28" style={{ background: "#E2E8F8" }} />
                      <div className="h-2.5 rounded-full w-40" style={{ background: "#E2E8F8" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty */}
            {conversations?.length === 0 && (
              <div className="flex flex-col items-center justify-center h-52 text-center px-6">
                <div className="w-14 h-14 rounded-3xl flex items-center justify-center mb-3 border border-[#E2E8F8]"
                  style={{ background: "linear-gradient(135deg, rgba(255,92,92,0.08), rgba(0,212,255,0.08))" }}>
                  <Sparkles size={22} style={{ color: "#FF5C5C" }} />
                </div>
                <p className="text-sm font-semibold" style={{ color: "#0F1535" }}>No conversations yet</p>
                <p className="text-xs mt-1" style={{ color: "#9BA5C9" }}>Head to People tab to start chatting!</p>
              </div>
            )}

            {/* List */}
            {conversations
              ?.filter((c) => {
                if (!search.trim()) return true;
                const otherId = c.participantIds.find((id) => id !== currentUserId);
                const u = otherId ? getUserInfo(otherId) : null;
                return u?.name.toLowerCase().includes(search.toLowerCase());
              })
              .map((convo) => {
                const otherId = convo.participantIds.find((id) => id !== currentUserId);
                const otherUser = otherId ? getUserInfo(otherId) : null;
                const isOnline = otherId ? presenceMap?.[otherId] : false;
                const isActive = convo._id === activeConversationId;

                return (
                  <button
                    key={convo._id}
                    onClick={() => onSelectConversation(convo._id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all ${isActive ? "convo-active" : ""}`}
                    style={!isActive ? { borderLeft: "3px solid transparent" } : {}}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "#F0F4FF"; }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
                  >
                    <Avatar name={otherUser?.name ?? "?"} imageUrl={otherUser?.imageUrl} size="md" isOnline={isOnline ?? false} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold truncate" style={{ color: isActive ? "#FF5C5C" : "#0F1535" }}>
                          {otherUser?.name ?? "Loading..."}
                        </span>
                        <span className="text-[10px] flex-shrink-0 ml-2" style={{ color: "#9BA5C9" }}>
                          {formatSidebarTime(convo.lastMessageTime)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="text-xs truncate" style={{ color: "#5A6490" }}>
                          {convo.lastMessagePreview ?? "No messages yet"}
                        </span>
                        {convo.unreadCount > 0 && (
                          <span className="flex-shrink-0 ml-2 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
                            style={{ background: "linear-gradient(135deg, #FF5C5C, #FF8C42)", boxShadow: "0 2px 8px rgba(255,92,92,0.4)" }}>
                            {convo.unreadCount > 9 ? "9+" : convo.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
          </>
        )}

        {/* ── PEOPLE TAB ── */}
        {tab === "people" && (
          <>
            {/* Skeleton */}
            {!users && (
              <div className="p-3 space-y-1">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-2xl animate-pulse">
                    <div className="w-11 h-11 rounded-2xl flex-shrink-0" style={{ background: "#E2E8F8" }} />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 rounded-full w-24" style={{ background: "#E2E8F8" }} />
                      <div className="h-2.5 rounded-full w-36" style={{ background: "#E2E8F8" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty */}
            {users?.length === 0 && (
              <div className="flex flex-col items-center justify-center h-52 text-center px-6">
                <div className="w-14 h-14 rounded-3xl flex items-center justify-center mb-3 border border-[#E2E8F8]"
                  style={{ background: "linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,229,160,0.08))" }}>
                  <Users size={22} style={{ color: "#00D4FF" }} />
                </div>
                <p className="text-sm font-semibold" style={{ color: "#0F1535" }}>
                  {search ? "No users found" : "No other users yet"}
                </p>
                <p className="text-xs mt-1" style={{ color: "#9BA5C9" }}>
                  {search ? "Try a different name" : "Invite friends to Echo!"}
                </p>
              </div>
            )}

            {/* People list */}
            {users?.map((u) => {
              const isOnline = userPresenceMap?.[u.clerkId] ?? false;
              return (
                <button
                  key={u.clerkId}
                  onClick={() => handleUserClick(u.clerkId)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left transition-all group"
                  onMouseEnter={e => e.currentTarget.style.background = "#F0F4FF"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <Avatar name={u.name} imageUrl={u.imageUrl} size="md" isOnline={isOnline} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "#0F1535" }}>{u.name}</p>
                    <p className="text-xs truncate" style={{ color: "#9BA5C9" }}>{u.email}</p>
                  </div>
                  <div className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    style={{ background: "linear-gradient(135deg, rgba(255,92,92,0.1), rgba(0,212,255,0.1))" }}>
                    <MessageSquarePlus size={14} style={{ color: "#FF5C5C" }} />
                  </div>
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}