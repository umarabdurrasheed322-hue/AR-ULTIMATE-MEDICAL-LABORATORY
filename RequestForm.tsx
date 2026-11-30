"use client";
import { useState, type FormEvent } from "react";
const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
type Mode = "appointment" | "contact";
function F({ id, label, hint, errors, children }: { id: string; label: string; hint?: string; errors: Record<string, string>; children: React.ReactNode }) {
  return (<div><label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>{children}
    {errors[id] && <p id={`${id}-err`} role="alert" className="mt-1 text-sm text-red-700">{errors[id]}</p>}{hint && !errors[id] && <p className="mt-1 text-xs text-slate-600">{hint}</p>}</div>);
}
export default function RequestForm({ mode, whatsapp, options = [], defaultService = "" }: { mode: Mode; whatsapp: string; options?: string[]; defaultService?: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [link, setLink] = useState("");
  const appt = mode === "appointment", today = new Date().toISOString().slice(0, 10);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); if (f.get("company")) return;
    const name = clean(f.get("name"), 80), phone = clean(f.get("phone"), 20), service = clean(f.get("service"), 120), date = clean(f.get("date"), 10), time = clean(f.get("time"), 5), message = clean(f.get("message"), 500), err: Record<string, string> = {};
    if (name.length < 2) err.name = "Enter your full name.";
    if (!/^\+?[\d\s()-]{7,20}$/.test(phone) || phone.replace(/\D/g, "").length < 7) err.phone = "Enter a valid phone number, e.g. +234 800 000 0000.";
    if (appt && !service) err.service = "Enter or choose the service or test you need.";
    if (appt && date && date < today) err.date = "Choose today or a future date.";
    if (!appt && message.length < 5) err.message = "Write a short message (at least 5 characters).";
    setErrors(err); if (Object.keys(err).length) return;
    if (!whatsapp) { setStatus("error"); return; }
    setStatus("sending");
    const lines = appt ? ["Appointment REQUEST (not confirmed)", `Name: ${name}`, `Phone: ${phone}`, `Service/test: ${service}`, date && `Preferred date: ${date}`, time && `Preferred time: ${time}`, message && `Message: ${message}`] : ["Website enquiry", `Name: ${name}`, `Phone: ${phone}`, `Message: ${message}`];
    const url = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`;
    setLink(url); setStatus("done"); window.open(url, "_blank", "noopener");
  }
  const a = (id: string) => ({ id, name: id, "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `${id}-err` : undefined });
  return (
    <form onSubmit={submit} noValidate className="panel space-y-4 p-5 md:p-8">
      <F errors={errors} id="name" label="Full name"><input {...a("name")} className="input" autoComplete="name" maxLength={80} required /></F>
      <F errors={errors} id="phone" label="Phone number"><input {...a("phone")} className="input" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} required /></F>
      {appt && <>
        <F errors={errors} id="service" label="Requested service or test" hint="Pick from the catalogue or type your own."><input {...a("service")} className="input" list="svc" maxLength={120} defaultValue={defaultService} required /><datalist id="svc">{options.map((o) => <option key={o} value={o} />)}</datalist></F>
        <div className="grid gap-4 sm:grid-cols-2"><F errors={errors} id="date" label="Preferred date (optional)"><input {...a("date")} className="input" type="date" min={today} /></F><F errors={errors} id="time" label="Preferred time (optional)"><input {...a("time")} className="input" type="time" /></F></div></>}
      <F errors={errors} id="message" label={appt ? "Message (optional)" : "Your message"}><textarea {...a("message")} className="input min-h-28" maxLength={500} /></F>
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <p className="text-xs text-slate-600">Do not include medical history. Your details are sent to the laboratory through WhatsApp; this website does not store them. Payment is arranged with the laboratory in person. See the <a className="underline" href="/privacy">privacy policy</a>.</p>
      <button type="submit" disabled={status === "sending"} className="btn btn-wa w-full disabled:opacity-60">{status === "sending" ? "Preparing message…" : appt ? "Send request on WhatsApp" : "Send enquiry on WhatsApp"}</button>
      <div aria-live="polite">
        {status === "done" && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">WhatsApp should now be open with your message ready. Press send there to reach the laboratory.{appt && " This is a request only. It is not a confirmed appointment."} <a className="font-semibold underline" href={link} target="_blank" rel="noopener noreferrer">Open WhatsApp again</a></p>}
        {status === "error" && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">The laboratory&apos;s WhatsApp number has not been configured yet, so nothing was sent.</p>}
      </div>
    </form>
  );
}
