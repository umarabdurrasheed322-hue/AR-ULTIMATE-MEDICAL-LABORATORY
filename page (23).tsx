import { siteConfig as s } from "@/config/site";
import { meta } from "@/lib/seo";
import PageHero from "@/components/PageHero";
export const metadata = meta("Privacy policy", `How ${s.name} handles personal information on this website.`, "/privacy");
const sec = [
  ["What this website collects", "The appointment and enquiry forms ask for your name, phone number, the service you need, and an optional date, time and message. This website does not store these details. They are placed in a WhatsApp message that you choose to send to the laboratory."],
  ["What not to send", "Do not include medical history, test results or other sensitive details in the forms. Share these only when the laboratory asks, through a channel it confirms."],
  ["WhatsApp", "Once you send a message, WhatsApp processes it under its own terms and privacy policy."],
  ["Cookies and tracking", "This website does not currently set advertising or analytics cookies. This section will be updated if that changes."],
  ["Results", "This website does not provide access to medical results."],
  ["Payments", "This website does not take online payments. Payment is arranged with the laboratory in person."],
  ["Staff accounts", "The laboratory's staff sign in to a separate, protected dashboard to update tests, prices and website content. Staff accounts and a record of changes are stored securely. No patient records are stored."],
  ["Your rights", "Under the Nigeria Data Protection Act 2023 you may ask the laboratory about the personal data it holds about you, and ask for it to be corrected or deleted where the law allows. Contact the laboratory using the details on the Contact page."],
  ["Placeholder", "The name of the data controller, registered contact details and any data protection officer are to be supplied. Have this policy reviewed by a qualified Nigerian data protection professional before launch."],
];
export default function Privacy() {
  return (<>
    <PageHero eyebrow="Privacy" title="Privacy policy." accent="policy" />
    <div className="wrap max-w-3xl py-14">{sec.map(([h, p]) => <section key={h} className="mb-8"><h2 className="text-2xl">{h}</h2><p className="mt-2 text-slate-600">{p}</p></section>)}</div>
  </>);
}
