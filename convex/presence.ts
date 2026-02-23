import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const ONLINE_THRESHOLD_MS = 30000; // 30 seconds

// Update presence (called periodically from client)
export const updatePresence = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("presence")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        lastSeen: Date.now(),
        isOnline: true,
      });
    } else {
      await ctx.db.insert("presence", {
        userId: args.userId,
        lastSeen: Date.now(),
        isOnline: true,
      });
    }
  },
});

// Set user offline
export const setOffline = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("presence")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { isOnline: false });
    }
  },
});

// Get online status for a list of users
export const getPresenceForUsers = query({
  args: { userIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    const allPresence = await ctx.db.query("presence").collect();
    const now = Date.now();

    const result: Record<string, boolean> = {};
    for (const userId of args.userIds) {
      const p = allPresence.find((p) => p.userId === userId);
      result[userId] =
        p ? p.isOnline && now - p.lastSeen < ONLINE_THRESHOLD_MS : false;
    }
    return result;
  },
});
