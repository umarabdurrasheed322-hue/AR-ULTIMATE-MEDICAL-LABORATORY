import Link from "next/link";
import { q } from "@/lib/db";
import { ActionForm, Field, Submit } from "@/components/admin/ui";
import { saveContact, saveAbout, saveCampaign } from "../../actions";
export default async function Content() {
  const m: Record<string, string> = Object.fromEntries((await q("select key,value from settings")).map((r) => [r.key, r.value]));
  const c = (await q("select * from campaign where id=1"))[0] ?? {};
  return (<>
    <h1 className="adm-h1">Website content</h1>
    <section className="adm-card"><h2 className="adm-h2">Contact details &amp; hours</h2>
      <ActionForm action={saveContact} className="adm-form">
        <div className="adm-two"><Field name="phone" label="Telephone"><input id="phone" name="phone" defaultValue={m.phone} className="input" inputMode="tel" /></Field><Field name="whatsapp" label="WhatsApp number" hint="With country code, no +."><input id="whatsapp" name="whatsapp" defaultValue={m.whatsapp} className="input" inputMode="numeric" /></Field></div>
        <Field name="email" label="Email (optional)"><input id="email" name="email" type="email" defaultValue={m.email} className="input" /></Field>
        <Field name="address" label="Address (one line per row)"><textarea id="address" name="address" defaultValue={m.address} className="input" rows={3} /></Field>
        <Field name="hours" label="Opening hours (one per line, “Days | Hours”)" hint="Example: Monday to Friday | 8:00 am to 5:00 pm"><textarea id="hours" name="hours" defaultValue={m.hours} className="input" rows={3} /></Field>
        <Field name="hours_note" label="Note shown when no hours are listed"><input id="hours_note" name="hours_note" defaultValue={m.hours_note} className="input" /></Field>
        <div className="adm-two"><Field name="facebook" label="Facebook link"><input id="facebook" name="facebook" defaultValue={m.facebook} className="input" placeholder="https://" /></Field><Field name="instagram" label="Instagram link"><input id="instagram" name="instagram" defaultValue={m.instagram} className="input" placeholder="https://" /></Field></div>
        <Field name="x" label="X (Twitter) link"><input id="x" name="x" defaultValue={m.x} className="input" placeholder="https://" /></Field>
        <label className="adm-check"><input type="checkbox" name="live" defaultChecked={m.live === "true"} /> Website is live (hides the preview notice and lets search engines list the site)</label>
        <Submit>Save contact details</Submit></ActionForm></section>
    <section className="adm-card"><h2 className="adm-h2">Seasonal campaign (home page)</h2>
      <ActionForm action={saveCampaign} className="adm-form">
        <label className="adm-check"><input type="checkbox" name="active" defaultChecked={c.active} /> Show this campaign on the home page</label>
        <div className="adm-two"><Field name="start_date" label="Start date (optional)"><input id="start_date" name="start_date" type="date" defaultValue={c.start_date} className="input" /></Field><Field name="end_date" label="End date (optional)" hint="It switches off by itself after this day."><input id="end_date" name="end_date" type="date" defaultValue={c.end_date} className="input" /></Field></div>
        <div className="adm-two"><Field name="eyebrow" label="Small heading"><input id="eyebrow" name="eyebrow" defaultValue={c.eyebrow} className="input" /></Field><Field name="highlight" label="Highlighted word"><input id="highlight" name="highlight" defaultValue={c.highlight} className="input" /></Field></div>
        <Field name="title" label="Headline"><input id="title" name="title" defaultValue={c.title} className="input" /></Field>
        <Field name="body" label="Message"><textarea id="body" name="body" defaultValue={c.body} className="input" rows={3} /></Field>
        <Field name="list_title" label="List title"><input id="list_title" name="list_title" defaultValue={c.list_title} className="input" /></Field>
        <Field name="items" label="List items (one per line)"><textarea id="items" name="items" defaultValue={(c.items ?? []).join("\n")} className="input" rows={4} /></Field>
        <Field name="cta_label" label="Button text"><input id="cta_label" name="cta_label" defaultValue={c.cta_label} className="input" /></Field>
        <Submit>Save campaign</Submit></ActionForm></section>
    <section className="adm-card"><h2 className="adm-h2">About page text</h2><p className="adm-hint">Leave a box empty to show “to be added”. Only write what the laboratory has confirmed.</p>
      <ActionForm action={saveAbout} className="adm-form">
        {([["story", "Our story"], ["mission", "Mission"], ["vision", "Vision"], ["values", "Values and approach to patient service"], ["team", "Our team"]] as const).map(([k, l]) => <Field key={k} name={k} label={l}><textarea id={k} name={k} defaultValue={m["about_" + k]} className="input" rows={3} /></Field>)}
        <Submit>Save About page</Submit></ActionForm></section>
    <p><Link href="/admin/faqs" className="adm-link">Edit the FAQ questions →</Link></p>
  </>);
}
