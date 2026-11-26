import type { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "outline";
  href?: string;
  className?: string;
};

export function Button({
  children,
  variant = "primary",
  href,
  className = "",
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-light tracking-wide transition duration-150 cursor-pointer";
  const variantStyles =
    variant === "primary"
      ? "bg-[#0f3d39] text-white hover:bg-[#14504b]"
      : "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50";

  const classes = `${baseStyles} ${variantStyles} ${className}`;

  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }

  return <button className={classes}>{children}</button>;
}
