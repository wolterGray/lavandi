import { Link } from "react-router-dom";
import Button from "./Button";

export const BOOKING_PATH = "/booking";

export function getBookingPath(serviceSlug = "") {
  const slug = String(serviceSlug ?? "").trim();
  return slug ? `${BOOKING_PATH}?service=${encodeURIComponent(slug)}` : BOOKING_PATH;
}

export function BookVisitLink({ onClick, className = "", children, serviceSlug, ...props }) {
  return (
    <Link
      to={getBookingPath(serviceSlug)}
      className={`site-button ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </Link>
  );
}

export default function BookVisitButton({ onClick, serviceSlug, variant = "booking", ...props }) {
  return (
    <Button
      {...props}
      variant={variant}
      to={getBookingPath(serviceSlug)}
      onClick={onClick}
    />
  );
}

