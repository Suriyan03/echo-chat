import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Upsert user when they sign in via Clerk webhook or on first load
export const upsertUser = mutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        email: args.email,
        imageUrl: args.imageUrl,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      name: args.name,
      email: args.email,
      imageUrl: args.imageUrl,
      createdAt: Date.now(),
    });
  },
});

// Get all users except the current user
export const getAllUsers = query({
  args: { currentClerkId: v.string(), search: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const allUsers = await ctx.db.query("users").collect();
    let filtered = allUsers.filter((u) => u.clerkId !== args.currentClerkId);

    if (args.search && args.search.trim()) {
      const lower = args.search.toLowerCase();
      filtered = filtered.filter((u) =>
        u.name.toLowerCase().includes(lower) ||
        u.email.toLowerCase().includes(lower)
      );
    }

    return filtered;
  },
});

// Get a single user by clerkId
export const getUserByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();
  },
});

// Get multiple users by clerkIds
export const getUsersByClerkIds = query({
  args: { clerkIds: v.array(v.string()) },
  handler: async (ctx, args) => {
    const users = await ctx.db.query("users").collect();
    return users.filter((u) => args.clerkIds.includes(u.clerkId));
  },
});
