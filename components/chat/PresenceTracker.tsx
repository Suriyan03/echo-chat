"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export function PresenceTracker() {
  const { user } = useUser();
  const updatePresence = useMutation(api.presence.updatePresence);
  const setOffline = useMutation(api.presence.setOffline);

  useEffect(() => {
    if (!user) return;

    // Ping every 20 seconds
    const interval = setInterval(() => {
      updatePresence({ userId: user.id });
    }, 20000);

    // Initial ping
    updatePresence({ userId: user.id });

    // Set offline on page unload
    const handleUnload = () => {
      setOffline({ userId: user.id });
    };

    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        setOffline({ userId: user.id });
      } else {
        updatePresence({ userId: user.id });
      }
    });

    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [user, updatePresence, setOffline]);

  return null;
}
