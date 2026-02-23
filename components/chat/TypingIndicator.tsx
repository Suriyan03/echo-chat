"use client";

interface TypingIndicatorProps {
  userName: string;
}

export function TypingIndicator({ userName }: TypingIndicatorProps) {
  return (
    <div className="flex items-end gap-2 msg-in">
      <div className="w-9 flex-shrink-0" />
      <div className="flex flex-col items-start">
        <div className="px-4 py-3 bg-white border border-border rounded-2xl rounded-bl-sm shadow-soft flex items-center gap-2.5">
          <div className="flex gap-1 items-center">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
          <span className="text-xs text-ink-dim font-medium">{userName} is typing</span>
        </div>
      </div>
    </div>
  );
}
