import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Users synced from Clerk
  users: defineTable({
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),

  // One-on-one conversations
  conversations: defineTable({
    participantIds: v.array(v.string()), // clerkIds of participants
    lastMessageTime: v.optional(v.number()),
    lastMessagePreview: v.optional(v.string()),
  }).index("by_participants", ["participantIds"]),

  // Messages in conversations
  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.string(), // clerkId
    content: v.string(),
    createdAt: v.number(),
    isDeleted: v.optional(v.boolean()),
    reactions: v.optional(
      v.array(
        v.object({
          emoji: v.string(),
          userIds: v.array(v.string()),
        })
      )
    ),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_conversation_time", ["conversationId", "createdAt"]),

  // Unread message counts per user per conversation
  unreadCounts: defineTable({
    userId: v.string(), // clerkId
    conversationId: v.id("conversations"),
    count: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_conversation", ["userId", "conversationId"]),

  // Online/offline presence
  presence: defineTable({
    userId: v.string(), // clerkId
    lastSeen: v.number(),
    isOnline: v.boolean(),
  }).index("by_user", ["userId"]),

  // Typing indicators
  typingIndicators: defineTable({
    conversationId: v.id("conversations"),
    userId: v.string(), // clerkId
    updatedAt: v.number(),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_conversation_and_user", ["conversationId", "userId"]),
});
