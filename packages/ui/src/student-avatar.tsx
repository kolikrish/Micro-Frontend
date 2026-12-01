import React from "react";

interface StudentAvatarProps {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function getInitials(name: string): string {
  if (!name) return "ST";
  return (
    name
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .join("")
      .toUpperCase()
      .slice(0, 2) || "ST"
  );
}

export function StudentAvatar({
  name,
  size = "sm",
  className = "",
}: StudentAvatarProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs rounded-full",
    md: "w-9 h-9 text-xs rounded-full",
    lg: "w-11 h-11 text-sm rounded-full",
  }[size];

  return (
    <div
      className={`${sizeClasses} bg-[#E7F5ED] dark:bg-[#173626] text-[#146C43] dark:text-[#63D699] font-bold flex items-center justify-center shrink-0 border border-[#157046]/15 dark:border-[#28A76B]/25 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
