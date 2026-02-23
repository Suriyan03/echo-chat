"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { UserSync } from "./UserSync";
import { PresenceTracker } from "./PresenceTracker";
import { Sidebar } from "./Sidebar";
import { ChatArea } from "./ChatArea";
import { Id } from "@/convex/_generated/dataModel";

export default function ChatLayout() {
  const { user } = useUser();
  const [activeConversationId, setActiveConversationId] =
    useState<Id<"conversations"> | null>(null);
  const [mobileView, setMobileView] = useState<"sidebar" | "chat">("sidebar");

  const handleSelectConversation = (id: Id<"conversations">) => {
    setActiveConversationId(id);
    setMobileView("chat");
  };

  const handleBack = () => {
    setMobileView("sidebar");
  };

  if (!user) return null;

  return (
    <div className="h-screen mesh-bg flex overflow-hidden">
      <UserSync />
      <PresenceTracker />

      {/* Sidebar */}
      <div
        className={`
          ${mobileView === "sidebar" ? "flex" : "hidden"}
          md:flex
          w-full md:w-80 lg:w-96
          flex-shrink-0
          border-r border-border
          bg-surface/50
          flex-col
        `}
      >
        <Sidebar
          currentUserId={user.id}
          activeConversationId={activeConversationId}
          onSelectConversation={handleSelectConversation}
        />
      </div>

      {/* Chat Area */}
      <div
        className={`
          ${mobileView === "chat" ? "flex" : "hidden"}
          md:flex
          flex-1
          flex-col
          min-w-0
        `}
      >
        <ChatArea
          currentUserId={user.id}
          currentUserName={user.fullName ?? user.username ?? "Me"}
          conversationId={activeConversationId}
          onBack={handleBack}
        />
      </div>
    </div>
  );
}
