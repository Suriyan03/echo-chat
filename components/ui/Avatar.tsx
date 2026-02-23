"use client";

import { getInitials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  imageUrl?: string;
  size?: "xs" | "sm" | "md" | "lg";
  isOnline?: boolean;
}

const sizes = {
  xs: { container: "w-7 h-7", text: "text-[10px]", dot: "w-2 h-2", border: "border-[1.5px]" },
  sm: { container: "w-9 h-9", text: "text-xs", dot: "w-2.5 h-2.5", border: "border-2" },
  md: { container: "w-11 h-11", text: "text-sm", dot: "w-3 h-3", border: "border-2" },
  lg: { container: "w-14 h-14", text: "text-base", dot: "w-3.5 h-3.5", border: "border-2" },
};

// Generate a consistent gradient based on name
function getGradient(name: string) {
  const gradients = [
    "from-coral to-[#FF8C42]",
    "from-[#00D4FF] to-[#00E5A0]",
    "from-[#667EEA] to-[#764BA2]",
    "from-[#F093FB] to-[#F5576C]",
    "from-[#4FACFE] to-[#00F2FE]",
    "from-[#43E97B] to-[#38F9D7]",
    "from-[#FA709A] to-[#FEE140]",
    "from-[#A18CD1] to-[#FBC2EB]",
  ];
  const index = name.charCodeAt(0) % gradients.length;
  return gradients[index];
}

export function Avatar({ name, imageUrl, size = "md", isOnline }: AvatarProps) {
  const s = sizes[size];
  const gradient = getGradient(name);

  return (
    <div className="relative flex-shrink-0">
      <div
        className={`${s.container} rounded-2xl overflow-hidden flex items-center justify-center bg-gradient-to-br ${gradient} shadow-soft`}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className={`${s.text} font-bold text-white`}>
            {getInitials(name)}
          </span>
        )}
      </div>
      {isOnline !== undefined && (
        <div
          className={`absolute -bottom-0.5 -right-0.5 ${s.dot} rounded-full ${s.border} border-white transition-all duration-500 ${
            isOnline
              ? "bg-mint online-pulse"
              : "bg-ink-muted"
          }`}
        />
      )}
    </div>
  );
}
