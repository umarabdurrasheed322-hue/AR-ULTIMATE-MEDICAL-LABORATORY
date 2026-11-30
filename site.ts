/**
 * SINGLE SOURCE OF TRUTH for business details.
 * Contact details, hours, About text, campaign, services, FAQs, tests and prices are edited in the admin dashboard (/admin);
 * the values below are only the defaults used before the database is read. Colours: src/app/globals.css (@theme).
 * Empty values (email, hours, social) are simply hidden or shown as "contact us" until supplied.
 */
export const siteConfig = {
  name: "AR Ultimate Medical Laboratory",
  location: "Lagos, Nigeria",
  area: "Ikeja",
  description: "AR Ultimate Medical Laboratory in Ikeja, Lagos: laboratory tests, ultrasound services, general medical check-ups and specialist referrals.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** true = search engines blocked + preview notice shown. Set false when the items named in previewNotice are done. */
  placeholderMode: true,
  previewNotice: "Preview build. Opening hours, the email address and the About page text can be added in the admin dashboard.",
  /** Official logo (extracted from the laboratory's photograph) lives in /public/brand/logo.png. Replace that file with a vector or higher-resolution original when available. */
  logo: { src: "/brand/logo.png", alt: "AR Ultimate Medical Laboratory logo", width: 860, height: 838, wordmark: ["AR ULTIMATE", "MEDICAL LABORATORY"] },
  phone: "+2348054434972",
  whatsapp: "2348068339574",
  email: "",
  addressLines: ["No. 1, Kasumu Aleshinloye Street,", "Agidingbi, Ikeja,", "Lagos State, Nigeria."],
  hours: [] as { days: string; time: string }[], // e.g. { days: "Monday to Friday", time: "8:00 am to 5:00 pm" }
  hoursNote: "Please contact us to confirm opening hours.",
  social: { facebook: "", instagram: "", x: "" } as Record<string, string>,
};

const digits = (s: string) => s.replace(/\D/g, "");
const pretty = (n: string) => digits(n).replace(/^234(\d{3})(\d{3})(\d{4})$/, "+234 $1 $2 $3");
export const addressText = () => siteConfig.addressLines.join(" ").replace(/,\s*$/, "").replace(/\.$/, "");
export const phoneDisplay = () => pretty(siteConfig.phone);
export const waDisplay = () => pretty(siteConfig.whatsapp);
/** WhatsApp link, or /contact when no number is configured (never a dead link). */
export const waLink = (text?: string) =>
  siteConfig.whatsapp ? `https://wa.me/${digits(siteConfig.whatsapp)}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "/contact";
export const telLink = () => (siteConfig.phone ? `tel:+${digits(siteConfig.phone)}` : "/contact");
export const mapsLink = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText())}`;
export const directionsLink = () => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressText())}`;
export const nav = [
  { href: "/", label: "Home" }, { href: "/about", label: "About" }, { href: "/services", label: "Services" },
  { href: "/tests", label: "Test catalogue" }, { href: "/packages", label: "Packages" },
  { href: "/faq", label: "FAQ" }, { href: "/contact", label: "Contact" },
];
