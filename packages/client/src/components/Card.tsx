import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {}

export default function Card({ className = "", children, ...props }: CardProps) {
  return (
    <div {...props} className={["bg-white border border-zinc-200 rounded-lg p-8 w-full max-w-sm", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}
