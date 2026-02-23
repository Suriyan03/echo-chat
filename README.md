# Echo — Real-Time Chat App

A production-ready real-time messaging app built with **Next.js 14**, **TypeScript**, **Convex**, and **Clerk**.

![Echo Chat App](https://placehold.co/800x400/0a0a0f/7c6aff?text=Echo+Chat)

---

## ✨ Features

| # | Feature | Status |
|---|---------|--------|
| 1 | Clerk Authentication (email + social) | ✅ |
| 2 | User List & Search | ✅ |
| 3 | Real-Time Direct Messages (Convex subscriptions) | ✅ |
| 4 | Smart Message Timestamps | ✅ |
| 5 | Empty States (no chats, no messages, no search results) | ✅ |
| 6 | Responsive Layout (mobile + desktop) | ✅ |
| 7 | Online/Offline Presence Indicators | ✅ |
| 8 | Typing Indicators with auto-dismiss | ✅ |
| 9 | Unread Message Badges with real-time updates | ✅ |
| 10 | Smart Auto-Scroll with "↓ New messages" button | ✅ |
| 11 | Soft-Delete Own Messages | ✅ |
| 12 | Message Reactions (👍 ❤️ 😂 😮 😢) | ✅ |
| 13 | Skeleton Loading States | ✅ |

---

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Convex (real-time DB + functions)
- **Auth**: Clerk
- **Fonts**: Sora + JetBrains Mono (Google Fonts)

---

## 🚀 Setup Instructions

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/livechat-app.git
cd livechat-app
npm install
```

### 2. Set up Clerk

1. Go to [clerk.com](https://clerk.com) and create a new application.
2. Enable **Email/Password** and **Google** (or any social provider) in the Clerk dashboard.
3. Under **JWT Templates**, create a new template named `convex` with:
   ```json
   {
     "aud": "convex"
   }
   ```
4. Copy your API keys from the Clerk dashboard.

### 3. Set up Convex

```bash
npx convex dev
```

This will:
- Prompt you to log in to Convex
- Create a new project
- Give you your `NEXT_PUBLIC_CONVEX_URL`

### 4. Link Clerk to Convex

In your Convex dashboard:
1. Go to **Settings → Authentication**
2. Add Clerk as a provider
3. Set the Issuer URL to your Clerk domain: `https://YOUR_CLERK_DOMAIN.clerk.accounts.dev`

Then in `convex/auth.config.ts`, update:
```ts
domain: "https://YOUR_CLERK_DOMAIN.clerk.accounts.dev"
```

Or use an env variable:
```ts
domain: process.env.CLERK_JWT_ISSUER_DOMAIN
```

And add to `.env.local`:
```
CLERK_JWT_ISSUER_DOMAIN=https://YOUR_CLERK_DOMAIN.clerk.accounts.dev
```

### 5. Create `.env.local`

```bash
cp .env.local.example .env.local
```

Fill in your values:
```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/

# Convex
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
CLERK_JWT_ISSUER_DOMAIN=https://your-clerk-domain.clerk.accounts.dev
```

### 6. Run the dev server

In two terminals:

```bash
# Terminal 1 — Convex backend
npx convex dev

# Terminal 2 — Next.js frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 📁 Project Structure

```
├── app/
│   ├── layout.tsx              # Root layout with Clerk + Convex providers
│   ├── page.tsx                # Redirects to /chat or /sign-in
│   ├── globals.css             # Global styles
│   ├── ConvexClientProvider.tsx
│   ├── chat/page.tsx           # Protected chat page
│   ├── sign-in/[[...sign-in]]/page.tsx
│   └── sign-up/[[...sign-up]]/page.tsx
│
├── components/
│   ├── chat/
│   │   ├── ChatLayout.tsx      # Main layout (sidebar + chat area)
│   │   ├── Sidebar.tsx         # Conversations list + user search
│   │   ├── ChatArea.tsx        # Message thread + input
│   │   ├── MessageBubble.tsx   # Individual message with reactions/delete
│   │   ├── TypingIndicator.tsx # Animated typing dots
│   │   ├── UserSync.tsx        # Syncs Clerk user to Convex on login
│   │   └── PresenceTracker.tsx # Keeps online status updated
│   └── ui/
│       └── Avatar.tsx          # User avatar with online indicator
│
├── convex/
│   ├── schema.ts               # Database schema (all tables)
│   ├── auth.config.ts          # Clerk auth config
│   ├── users.ts                # User queries/mutations
│   ├── conversations.ts        # Conversation queries/mutations
│   ├── messages.ts             # Message CRUD + reactions + unread
│   ├── presence.ts             # Online/offline status
│   └── typing.ts               # Typing indicators
│
├── lib/
│   └── utils.ts                # cn(), formatMessageTime(), getInitials()
│
└── middleware.ts               # Clerk route protection
```

---

## 🗄 Convex Schema

```
users          → clerkId, name, email, imageUrl, createdAt
conversations  → participantIds[], lastMessageTime, lastMessagePreview
messages       → conversationId, senderId, content, createdAt, isDeleted, reactions[]
unreadCounts   → userId, conversationId, count
presence       → userId, lastSeen, isOnline
typingIndicators → conversationId, userId, updatedAt
```

---

## 🌐 Deploy to Vercel

1. Push to GitHub
2. Import the repo into [Vercel](https://vercel.com)
3. Add all `.env.local` variables to Vercel's Environment Variables
4. Deploy!

For Convex production:
```bash
npx convex deploy
```

---

## 💡 Architecture Notes

- **Real-time**: All queries use Convex's `useQuery` hook which creates reactive subscriptions. Any DB change instantly updates all clients.
- **Presence**: Client pings every 20s. If `lastSeen` is > 30s old, user is shown as offline.
- **Typing**: Mutation fires on each keystroke; auto-clears after 2s of inactivity. Query filters out stale indicators > 3s old.
- **Unread**: Counter increments for other participants on each send, resets when they open the conversation.
- **Soft delete**: `isDeleted: true` flag instead of removing the record — preserves message history structure.
