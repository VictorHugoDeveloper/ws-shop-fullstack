export default function Input({ error, className = "", ...props }) {
  return (
    <input
      className={`w-full rounded-lg border px-3 py-2 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent ${error ? "border-danger focus:ring-danger" : "border-border"} ${className}`}
      {...props}
    />
  );
}
