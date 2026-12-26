// Institute details shown across the public site. Replace the placeholders with real values.
export const site = {
  name: "BIMyug",
  legacy: "Previously By Design & Draft Engineers",
  tagline: "One-Stop Institute for AEC Excellence",
  phone: "+91 00000 00000",
  email: "info@bimyug.com",
  address: "Institute address goes here",
  whatsapp: "",
};

export const nav = [
  { href: "/courses", label: "Courses" },
  { href: "/#journey", label: "How It Works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

/** Value for an <input type="date"> in Indian Standard Time. */
export function toDateInput(date: Date | null | undefined) {
  return date ? new Date(date.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10) : "";
}

export function formatDateTime(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
}

/** A point in time the given number of hours before now. */
export function hoursAgo(hours: number) {
  return new Date(Date.now() - hours * 3600_000);
}
