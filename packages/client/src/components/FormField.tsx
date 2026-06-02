import { InputHTMLAttributes, ReactNode } from "react";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode;
  id: string;
}

export default function FormField({ label, id, className = "", ...inputProps }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5 mb-4">
      <label htmlFor={id} className="text-sm font-medium text-zinc-600">
        {label}
      </label>
      <input
        {...inputProps}
        id={id}
        className={["px-3 py-2 border border-zinc-300 rounded-md text-sm", "outline-none transition-colors focus:border-indigo-500", className]
          .filter(Boolean)
          .join(" ")}
      />
    </div>
  );
}
