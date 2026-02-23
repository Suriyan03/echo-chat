import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get or create a conversation between two users
export const getOrCreateConversation = mutation({
  args: {
    currentUserId: v.string(),
    otherUserId: v.string(),
  },
  handler: async (ctx, args) => {
    // Find existing conversation
    const conversations = await ctx.db.query("conversations").collect();
    const existing = conversations.find(
      (c) =>
        c.participantIds.includes(args.currentUserId) &&
        c.participantIds.includes(args.otherUserId) &&
        c.participantIds.length === 2
    );

    if (existing) return existing._id;

    // Create new conversation
    return await ctx.db.insert("conversations", {
      participantIds: [args.currentUserId, args.otherUserId],
      lastMessageTime: Date.now(),
    });
  },
});

// Get all conversations for a user, sorted by last message time
export const getConversationsForUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const conversations = await ctx.db.query("conversations").collect();
    const userConvos = conversations.filter((c) =>
      c.participantIds.includes(args.userId)
    );

    // Sort by most recent
    userConvos.sort((a, b) => (b.lastMessageTime ?? 0) - (a.lastMessageTime ?? 0));

    // Get unread counts for this user
    const unreadRecords = await ctx.db
      .query("unreadCounts")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const unreadMap: Record<string, number> = {};
    unreadRecords.forEach((r) => {
      unreadMap[r.conversationId] = r.count;
    });

    return userConvos.map((c) => ({
      ...c,
      unreadCount: unreadMap[c._id] ?? 0,
    }));
  },
});

// Get a single conversation by ID
export const getConversation = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.conversationId);
  },
});
