import { Link } from "react-router-dom";
import Button from "./Button";

export const BOOKING_PATH = "/booking";

export function getBookingPath(serviceSlug = "", durationMinutes = "") {
  const slug = String(serviceSlug ?? "").trim();
  const duration = Number(durationMinutes);
  const query = new URLSearchParams();
  if (slug) query.set("service", slug);
  if (Number.isInteger(duration) && duration > 0) query.set("duration", String(duration));
  const search = query.toString();
  return search ? `${BOOKING_PATH}?${search}` : BOOKING_PATH;
}

export function BookVisitLink({ onClick, className = "", children, serviceSlug, durationMinutes, ...props }) {
  return (
    <Link
      to={getBookingPath(serviceSlug, durationMinutes)}
      className={`site-button ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </Link>
  );
}

export default function BookVisitButton({ onClick, serviceSlug, durationMinutes, variant = "booking", ...props }) {
  return (
    <Button
      {...props}
      variant={variant}
      to={getBookingPath(serviceSlug, durationMinutes)}
      onClick={onClick}
    />
  );
}

