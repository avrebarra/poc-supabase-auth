import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline" | "danger";

const variantClasses: Record<Variant, string> = {
  primary: "bg-indigo-500 text-white hover:bg-indigo-600 border-transparent mb-3",
  outline: "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50 mb-3",
  danger: "bg-red-500 text-white hover:bg-red-600 border-transparent",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export default function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={[
        "w-full px-4 py-2 rounded-md text-sm font-medium border",
        "transition-opacity disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer",
        variantClasses[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </button>
  );
}
