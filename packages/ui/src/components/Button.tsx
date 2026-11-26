import type { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
};

export function Button({ children }: ButtonProps) {
  return (
    <button className="rounded-lg bg-black px-5 py-3 text-white hover:bg-gray-800">
      {children}
    </button>
  );
}

