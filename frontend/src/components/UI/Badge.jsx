const variants = {
  danger: "bg-badge-out text-badge-out-text",
  warning: "bg-orange-100 text-orange-800",
  success: "bg-green-100 text-green-800",
  default: "bg-gray-100 text-text-secondary",
};

export default function Badge({ children, variant = "default", className = "" }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
}
