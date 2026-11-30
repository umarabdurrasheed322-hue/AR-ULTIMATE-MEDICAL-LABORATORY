import Link from "next/link";
import { telLink, waLink } from "@/config/site";
import { PhoneIcon, WhatsAppIcon } from "./Icons";
/** Mobile-only quick actions, sticks to the bottom while browsing. */
export default function MobileDock() {
  return (
    <aside id="dock" className="dock md:hidden" aria-label="Quick actions">
      <a href={telLink()}><PhoneIcon />Call</a>
      <a href={waLink("Hello, I would like to make an enquiry.")}><WhatsAppIcon />WhatsApp</a>
      <Link href="/appointments" className="dock-main">Book now</Link>
    </aside>
  );
}
