import { Loader2 } from "lucide-react";

const variants = {
  primary: "bg-accent hover:bg-accent-hover text-white",
  danger: "bg-danger hover:bg-red-600 text-white",
  outline: "border border-border text-text-primary hover:bg-gray-50",
};

export default function Button({ children, variant = "primary", loading = false, disabled = false, className = "", ...props }) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-medium transition-all duration-200 ease-in-out disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
