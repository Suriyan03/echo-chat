import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Send a message
export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    senderId: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: args.senderId,
      content: args.content,
      createdAt: Date.now(),
      isDeleted: false,
      reactions: [],
    });

    // Update conversation last message info
    await ctx.db.patch(args.conversationId, {
      lastMessageTime: Date.now(),
      lastMessagePreview:
        args.content.length > 50
          ? args.content.substring(0, 50) + "..."
          : args.content,
    });

    // Get conversation to find the other participant
    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) return messageId;

    // Increment unread count for the other participant(s)
    for (const participantId of conversation.participantIds) {
      if (participantId === args.senderId) continue;

      const existing = await ctx.db
        .query("unreadCounts")
        .withIndex("by_user_and_conversation", (q) =>
          q.eq("userId", participantId).eq("conversationId", args.conversationId)
        )
        .unique();

      if (existing) {
        await ctx.db.patch(existing._id, { count: existing.count + 1 });
      } else {
        await ctx.db.insert("unreadCounts", {
          userId: participantId,
          conversationId: args.conversationId,
          count: 1,
        });
      }
    }

    return messageId;
  },
});

// Get messages for a conversation
export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("messages")
      .withIndex("by_conversation_time", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .order("asc")
      .collect();
  },
});

// Soft delete a message
export const deleteMessage = mutation({
  args: {
    messageId: v.id("messages"),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message || message.senderId !== args.userId) {
      throw new Error("Unauthorized");
    }
    await ctx.db.patch(args.messageId, { isDeleted: true, content: "" });
  },
});

// Toggle a reaction on a message
export const toggleReaction = mutation({
  args: {
    messageId: v.id("messages"),
    userId: v.string(),
    emoji: v.string(),
  },
  handler: async (ctx, args) => {
    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    let reactions = message.reactions ? [...message.reactions] : [];
    const reactionIndex = reactions.findIndex((r) => r.emoji === args.emoji);

    if (reactionIndex === -1) {
      // Add new reaction
      reactions.push({ emoji: args.emoji, userIds: [args.userId] });
    } else {
      const reaction = reactions[reactionIndex];
      const userIndex = reaction.userIds.indexOf(args.userId);
      if (userIndex === -1) {
        // Add user to existing reaction
        reactions[reactionIndex] = {
          ...reaction,
          userIds: [...reaction.userIds, args.userId],
        };
      } else {
        // Remove user from reaction
        const newUserIds = reaction.userIds.filter((id) => id !== args.userId);
        if (newUserIds.length === 0) {
          reactions.splice(reactionIndex, 1);
        } else {
          reactions[reactionIndex] = { ...reaction, userIds: newUserIds };
        }
      }
    }

    await ctx.db.patch(args.messageId, { reactions });
  },
});

// Clear unread count when user opens a conversation
export const markConversationRead = mutation({
  args: {
    userId: v.string(),
    conversationId: v.id("conversations"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("unreadCounts")
      .withIndex("by_user_and_conversation", (q) =>
        q.eq("userId", args.userId).eq("conversationId", args.conversationId)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { count: 0 });
    }
  },
});
