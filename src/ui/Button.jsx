import { Link } from "react-router-dom";

const variants = {
  primary:
    "bg-gradient-to-br from-gold to-gold-hover text-void border border-gold/60 hover:brightness-110 font-medium transition duration-300",
  booking:
    "border border-gold/60 bg-gradient-to-br from-gold via-[#d2ac61] to-gold-hover text-void shadow-[0_8px_24px_rgba(197,160,89,0.16)] hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_12px_30px_rgba(197,160,89,0.28)] active:translate-y-0",
  secondary:
    "bg-white/[0.04] text-milk border border-white/[0.22] hover:border-gold hover:text-gold transition duration-300",
  ghost:
    "bg-transparent text-stone border border-transparent hover:text-milk transition duration-300",
  light:
    "bg-surface text-milk border border-border/50 hover:border-gold/40 hover:bg-gold/[0.05] transition duration-300",
  outlineLight:
    "bg-transparent text-milk border border-milk/40 hover:bg-gold hover:text-void transition duration-300",
};

const sizes = {
  md: "min-h-[48px] px-7 py-3.5",
  sm: "min-h-[42px] px-5 py-3",
  lg: "min-h-[52px] px-7 py-3.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  href,
  to,
  onClick,
  type = "button",
  ...props
}) {
  const classes = [
    "site-button inline-flex items-center justify-center gap-2 rounded-[2px] font-sans text-[0.75rem] font-medium uppercase tracking-[0.15em] transition-all duration-500 ease-luxury disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  ].join(" ");

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        className={classes}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes} {...props}>
      {children}
    </button>
  );
}
