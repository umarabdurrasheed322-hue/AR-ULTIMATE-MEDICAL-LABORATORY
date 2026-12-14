/** Schema + first-run seed. Catalogue data comes from the laboratory's printed price list (initial prices, owner-approved). */
import crypto from "node:crypto";
import { hashPassword } from "./password";

export const SCHEMA = `
create table if not exists users (id serial primary key, email text unique not null, name text not null, role text not null default 'editor', password_hash text not null, active boolean not null default true, failed_count int not null default 0, locked_until timestamptz, last_login timestamptz, created_at timestamptz not null default now());
create table if not exists sessions (id serial primary key, token_hash text unique not null, user_id int not null references users(id) on delete cascade, expires_at timestamptz not null, created_at timestamptz not null default now());
create table if not exists categories (id serial primary key, slug text unique not null, name text not null, group_name text, sort_order int not null default 0, active boolean not null default true);
create table if not exists tests (id serial primary key, slug text unique not null, name text not null, category_id int not null references categories(id), description text, preparation text, notes text, includes jsonb not null default '[]', price int, availability text not null default 'available', status text not null default 'draft', internal_note text, price_updated_at timestamptz, sort_order int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists packages (id serial primary key, slug text unique not null, name text not null, description text, internal_note text, status text not null default 'draft', sort_order int not null default 0, updated_at timestamptz not null default now());
create table if not exists package_prices (id serial primary key, package_id int not null references packages(id) on delete cascade, label text not null default '', price int not null, sort_order int not null default 0);
create table if not exists package_items (id serial primary key, package_id int not null references packages(id) on delete cascade, test_id int references tests(id) on delete cascade, label text, sort_order int not null default 0);
create table if not exists services (id serial primary key, slug text unique not null, name text not null, short text not null default '', description text not null default '', points jsonb not null default '[]', status text not null default 'published', sort_order int not null default 0);
create table if not exists faqs (id serial primary key, question text not null, answer text not null, status text not null default 'published', sort_order int not null default 0);
create table if not exists settings (key text primary key, value text not null default '');
create table if not exists campaign (id int primary key, active boolean not null default false, start_date text not null default '', end_date text not null default '', eyebrow text not null default '', title text not null default '', highlight text not null default '', body text not null default '', list_title text not null default '', items jsonb not null default '[]', cta_label text not null default '');
create table if not exists audit_log (id serial primary key, at timestamptz not null default now(), user_id int, user_email text, action text not null, entity text not null, entity_id int, entity_name text, changes jsonb);
alter table services add column if not exists image text;
alter table campaign add column if not exists badge text not null default '';
alter table campaign add column if not exists offers jsonb not null default '[]';
alter table campaign add column if not exists extras_title text not null default '';
alter table campaign add column if not exists extras jsonb not null default '[]';
alter table campaign add column if not exists notes jsonb not null default '[]';
alter table campaign add column if not exists validity text not null default '';
create index if not exists tests_cat on tests(category_id); create index if not exists audit_at on audit_log(at desc);
`;

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";

const CATS: [string, string | null][] = [
  ["Haematology / Serology", null], ["Urine Tests", "Microbiology"], ["Stool Tests", "Microbiology"], ["Sputum Tests", "Microbiology"], ["Swab Tests", "Microbiology"], ["Semen Analysis", "Microbiology"],
  ["Parasitology", null], ["Clinical Chemistry", null], ["Endocrinology", null], ["Hormonal Profile", null], ["Tumour Markers", null],
];
type T = { c: string; n: string; p: number; inc?: string[]; note?: string; internal?: string };
const H = "Haematology / Serology", U = "Urine Tests", ST = "Stool Tests", SP = "Sputum Tests", SW = "Swab Tests", SE = "Semen Analysis", PA = "Parasitology", CC = "Clinical Chemistry", EN = "Endocrinology", HP = "Hormonal Profile", TM = "Tumour Markers";
// Transcribed from the supplied price-list photographs. Panels list their components exactly as printed.
const TESTS: T[] = [
  { c: H, n: "Full Blood Count (FBC)", p: 5000 }, { c: H, n: "White Blood Cell Count (WBC)", p: 3000 }, { c: H, n: "Packed Cell Volume (PCV)", p: 2000 },
  { c: H, n: "Erythrocyte Sedimentation Rate (ESR)", p: 4000 }, { c: H, n: "Blood Group", p: 2500 }, { c: H, n: "Hb Genotype", p: 4000 }, { c: H, n: "Blood Pregnancy Test", p: 2000 },
  { c: H, n: "Hepatitis B Surface Antigen (HBsAg)", p: 4500 }, { c: H, n: "Hepatitis C Surface Antigen (HCV)", p: 5000 }, { c: H, n: "Widal Test", p: 4000 }, { c: H, n: "HbA1c", p: 15000 },
  { c: H, n: "Rheumatoid Factor", p: 10000 }, { c: H, n: "VDRL", p: 3500 }, { c: H, n: "HIV Screening", p: 4000 }, { c: H, n: "Serum Tuberculosis Antibody Screening (TB)", p: 5000 }, { c: H, n: "H. pylori", p: 7000 },
  { c: U, n: "Urine Microscopy, Culture and Sensitivity (MCS)", p: 7000 }, { c: U, n: "Urine Microscopy", p: 2500 },
  { c: ST, n: "Stool Microscopy", p: 3000 }, { c: ST, n: "Stool Microscopy, Culture and Sensitivity", p: 7000 }, { c: ST, n: "Stool Occult", p: 10000 },
  { c: SP, n: "Sputum Microscopy, Culture and Sensitivity", p: 7000 }, { c: SP, n: "Sputum for AFB", p: 7000 },
  { c: SW, n: "Urethral / Vaginal Swab Microscopy, Culture and Sensitivity", p: 7500 }, { c: SW, n: "Wound, Eyes and Ear Swab for Microscopy, Culture and Sensitivity", p: 7000 },
  { c: SE, n: "Seminal Fluid Analysis", p: 7000 }, { c: SE, n: "Seminal Fluid Microscopy, Culture and Sensitivity", p: 15000 }, { c: SE, n: "Post Coitus Urine Microscopy", p: 3000 },
  { c: PA, n: "Blood Film for Malaria Parasite", p: 3000 }, { c: PA, n: "Blood for Microfilaria", p: 4000 },
  { c: CC, n: "Fasting Blood Sugar (FBS)", p: 1500 }, { c: CC, n: "Random Blood Sugar", p: 1500, internal: "Printed as 'Random Blood Sugar (FBS)' on the price list." }, { c: CC, n: "2hrs PP Blood Sugar", p: 1500 },
  { c: CC, n: "Urinalysis", p: 2000 }, { c: CC, n: "PSA (Qualitative)", p: 7000 }, { c: CC, n: "PSA (Quantitative)", p: 18000 }, { c: CC, n: "Calcium", p: 7000 }, { c: CC, n: "Uric Acid", p: 10000 },
  { c: CC, n: "Phosphate", p: 7000 }, { c: CC, n: "Magnesium", p: 7000 },
  { c: CC, n: "Full Electrolyte, Urea and Creatinine", p: 12000, inc: ["Bicarbonate", "Chloride", "Potassium", "Sodium", "Urea", "Creatinine"] },
  { c: CC, n: "Liver Function Test", p: 12000, inc: ["Alkaline phosphatase", "Total bilirubin", "Direct bilirubin", "AST (SGOT)", "ALT (SGPT)"], internal: "The price list prints alkaline phosphatase twice; listed once here." },
  { c: CC, n: "Gamma Glutamyl Transferase (GGT)", p: 10000 },
  { c: CC, n: "Lipid Profile", p: 13000, inc: ["Total cholesterol", "LDL cholesterol", "HDL cholesterol", "Triglyceride"] }, { c: CC, n: "Total Cholesterol", p: 6000 },
  { c: EN, n: "Thyroid Function Test", p: 25000, inc: ["TSH", "Total T3", "Total T4"] },
  { c: HP, n: "Menstrual Disorder: LH, FSH, Prolactin and T4", p: 25000, inc: ["LH", "FSH", "Prolactin", "T4"] },
  { c: HP, n: "Female: LH, FSH, Prolactin, Progesterone (Luteal)", p: 25000, inc: ["LH", "FSH", "Prolactin", "Progesterone (luteal)"] },
  { c: HP, n: "Ovulation Profile", p: 25000 }, { c: HP, n: "Oestradiol", p: 7000 },
  { c: HP, n: "Male: LH, FSH, Prolactin and Testosterone", p: 25000, inc: ["LH", "FSH", "Prolactin", "Testosterone"] }, { c: HP, n: "Anti-Mullerian Hormone (AMH)", p: 20000 },
  { c: TM, n: "Tumour Markers", p: 50000, note: "The individual markers are not itemised on the price list. Please ask the laboratory which markers are included." },
];
type P = { n: string; prices: [string, number][]; items: (string | [string, string])[]; internal?: string };
const PACKAGES: P[] = [
  { n: "Domestic Screening Test", prices: [["", 20000]], items: ["Hepatitis B Surface Antigen (HBsAg)", "Hepatitis C Surface Antigen (HCV)", ["Serum Tuberculosis Antibody Screening (TB)", "Tuberculosis screening"], "HIV Screening", ["Blood Pregnancy Test", "Pregnancy test"]] },
  { n: "Food Handlers Test", prices: [["", 25000]], items: ["Hepatitis B Surface Antigen (HBsAg)", "Hepatitis C Surface Antigen (HCV)", ["Serum Tuberculosis Antibody Screening (TB)", "Tuberculosis screening"], "HIV Screening", "Stool Microscopy", "Widal Test"], internal: "The printed list shows tuberculosis screening as 500 inside this package; the 25,000 total only adds up if it is 5,000. Please confirm." },
  { n: "Pre-Marital Check-Up", prices: [["", 25000]], items: ["Hepatitis B Surface Antigen (HBsAg)", "Hepatitis C Surface Antigen (HCV)", "VDRL", ["Blood Group", "Blood group and rhesus typing"], "Hb Genotype", "HIV Screening", ["Blood Pregnancy Test", "Pregnancy test (female)"]] },
  { n: "Pre-Employment Test", prices: [["", 25000]], items: ["Hepatitis B Surface Antigen (HBsAg)", "Hepatitis C Surface Antigen (HCV)", ["", "Blood sugar"], "VDRL", ["Serum Tuberculosis Antibody Screening (TB)", "Tuberculosis serum antibody"], "HIV Screening"], internal: "The individual prices printed for these tests add up to 23,000; the printed package price is 25,000." },
  { n: "Full Medical Check-Up", prices: [["For men + PSA", 81000], ["For men without PSA", 63000], ["For women", 63300]], items: [], internal: "The printed list gives these three prices but does not list the included tests. Add them in the Packages screen once confirmed." },
];
const SERVICE_IMAGES: Record<string, string> = { "laboratory-tests": "scientist", "general-medical-check-ups": "checkup", "specialist-referrals": "doctor" }; // ultrasound has no photo yet
const SERVICES = [
  { n: "Laboratory tests", s: "All types of laboratory tests", d: "AR Ultimate Medical Laboratory provides laboratory testing for patients and customers in Ikeja, Lagos. Browse the test catalogue or ask us about any specific test.", pts: ["Search the test catalogue and open any test for details.", "Ask about a specific test on WhatsApp or by phone.", "Ask about any preparation before you visit."] },
  { n: "Ultrasound services", s: "Ultrasound services", d: "Ultrasound services are available at the laboratory. Contact us to ask about the scans offered, preparation and how to book.", pts: ["Ask which ultrasound scans are available.", "Ask about preparation and the price before you visit.", "Send an appointment request on WhatsApp."] },
  { n: "General medical check-ups", s: "General medical check-ups", d: "General medical check-ups help you understand your overall health status. See our screening packages or contact us to ask what a check-up includes.", pts: ["See the screening packages, including the Full Medical Check-Up.", "Ask what a general medical check-up includes.", "Send an appointment request on WhatsApp."] },
  { n: "Specialist referrals", s: "Specialist referrals", d: "Specialist referrals are part of the care we offer. Contact us to ask how referrals work.", pts: ["Ask how a specialist referral is arranged.", "Tell us what you need when you contact us.", "Send an appointment request on WhatsApp."] },
];
const FAQS: [string, string][] = [
  ["Where is the laboratory?", "The laboratory is in Agidingbi, Ikeja, Lagos. The Contact page has the full address and a directions link."],
  ["How can I contact the laboratory?", "Call or message the laboratory on WhatsApp using the numbers on the Contact page."],
  ["Which services are available?", "Laboratory tests, ultrasound services, general medical check-ups, screening packages and specialist referrals."],
  ["Is an appointment request a confirmed booking?", "No. A request is a message to the laboratory on WhatsApp or by phone. Your visit is only arranged once the laboratory replies and agrees a time with you."],
  ["Can I pay online?", "No. This website does not take online payments. Contact the laboratory to ask about a test and arrange payment in person."],
  ["Are the prices on this website final?", "The prices shown are the laboratory's listed prices. They can change, so please confirm with the laboratory before your visit."],
  ["How do I ask about a test?", "Open any test in the catalogue and press the WhatsApp button. Your message will already name the test."],
  ["Can I see my results on this website?", "No. This website does not provide access to medical results."],
  ["What personal information should I send in a request?", "Only your name, phone number and what you need. Do not send medical history or other sensitive details through the forms."],
];

const PROMO = {
  eyebrow: "Pre-Ramadan", title: "Pre-Ramadan Medical Check-Up", highlight: "", body: "Prepare for a healthier Ramadan with our comprehensive medical screening services.", badge: "Ramadan Promotion",
  offers: [{ label: "Men", original: 81000, promo: 65000 }, { label: "Women", original: 71000, promo: 55000 }],
  list_title: "Tests included", items: ["Full Blood Count", "Kidney Function Test", "Liver Function Test", "Hepatitis B and C Screening", "Venereal Disease Screening", "HIV Screening", "Cholesterol Profile", "Diabetes Test", "Body Electrolyte", "Urine for Bladder Infection", "Prostate Antigen Test"],
  extras_title: "Additional screening services", extras: ["Cancer Screening", "Cervical Screening", "Breast Scan", "Total Abdominal Scan", "Pelvic Scan and others"],
  notes: ["Our mobile team can visit clients to collect samples and deliver their results.", "Corporate bodies, organisations, schools and offices can contact us for private negotiations."],
  validity: "This promotional opportunity lasts until one week before Ramadan.", cta_label: "Book Your Test",
};
const PROMO_ARGS = () => [PROMO.eyebrow, PROMO.title, PROMO.highlight, PROMO.body, PROMO.badge, JSON.stringify(PROMO.offers), PROMO.list_title, JSON.stringify(PROMO.items), PROMO.extras_title, JSON.stringify(PROMO.extras), JSON.stringify(PROMO.notes), PROMO.validity, PROMO.cta_label];

type Qf = (sql: string, params?: unknown[]) => Promise<Record<string, any>[]>; // eslint-disable-line @typescript-eslint/no-explicit-any
export async function seedIfEmpty(d: { q: Qf }) {
  const q = d.q;
  if (Number((await q("select count(*)::int c from categories"))[0].c) === 0) {
    const cid: Record<string, number> = {};
    for (const [i, [name, grp]] of CATS.entries()) cid[name] = (await q("insert into categories(slug,name,group_name,sort_order) values($1,$2,$3,$4) returning id", [slugify(name), name, grp, i + 1]))[0].id;
    const tid: Record<string, number> = {};
    for (const [i, t] of TESTS.entries()) tid[t.n] = (await q("insert into tests(slug,name,category_id,notes,includes,price,availability,status,internal_note,sort_order) values($1,$2,$3,$4,$5::jsonb,$6,'available','published',$7,$8) returning id",
      [slugify(t.n), t.n, cid[t.c], t.note ?? null, JSON.stringify(t.inc ?? []), t.p, ["Initial price from the printed price list.", t.internal].filter(Boolean).join(" "), i + 1]))[0].id;
    for (const [i, p] of PACKAGES.entries()) {
      const pid = (await q("insert into packages(slug,name,internal_note,status,sort_order) values($1,$2,$3,'published',$4) returning id", [slugify(p.n), p.n, ["Initial prices from the printed price list.", p.internal].filter(Boolean).join(" "), i + 1]))[0].id;
      for (const [k, [label, price]] of p.prices.entries()) await q("insert into package_prices(package_id,label,price,sort_order) values($1,$2,$3,$4)", [pid, label, price, k]);
      for (const [k, it] of p.items.entries()) { const [tn, label] = Array.isArray(it) ? it : [it, null]; await q("insert into package_items(package_id,test_id,label,sort_order) values($1,$2,$3,$4)", [pid, tn ? tid[tn] : null, label || null, k]); }
    }
    for (const [i, s] of SERVICES.entries()) await q("insert into services(slug,name,short,description,points,status,sort_order,image) values($1,$2,$3,$4,$5::jsonb,'published',$6,$7)", [slugify(s.n), s.n, s.s, s.d, JSON.stringify(s.pts), i + 1, SERVICE_IMAGES[slugify(s.n)] ?? ""]);
    for (const [i, f] of FAQS.entries()) await q("insert into faqs(question,answer,sort_order) values($1,$2,$3)", [f[0], f[1], i + 1]);
    for (const [k, v] of Object.entries({ phone: "+2348054434972", whatsapp: "2348068339574", email: "", address: "No. 1, Kasumu Aleshinloye Street,\nAgidingbi, Ikeja,\nLagos State, Nigeria.", hours: "", hours_note: "Please contact us to confirm opening hours.", facebook: "", instagram: "", x: "", live: "false", about_story: "", about_mission: "", about_vision: "", about_values: "", about_team: "" })) await q("insert into settings(key,value) values($1,$2)", [k, v]);
    await q("insert into campaign(id,active,eyebrow,title,highlight,body,badge,offers,list_title,items,extras_title,extras,notes,validity,cta_label) values(1,true,$1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb,$9,$10::jsonb,$11::jsonb,$12,$13)", PROMO_ARGS());
    await q("insert into audit_log(user_email,action,entity,entity_name,changes) values('system','import','catalogue','Initial catalogue',$1::jsonb)", [JSON.stringify({ tests: TESTS.length, packages: PACKAGES.length, source: "Printed price list (initial prices approved by the laboratory owner)" })]);
  }
  await q("update campaign set eyebrow=$1,title=$2,highlight=$3,body=$4,badge=$5,offers=$6::jsonb,list_title=$7,items=$8::jsonb,extras_title=$9,extras=$10::jsonb,notes=$11::jsonb,validity=$12,cta_label=$13 where id=1 and offers='[]'::jsonb and title='Know your health status.'", PROMO_ARGS()); // older databases: replace the first simple campaign with the Pre-Ramadan promotion once
  for (const [slug, img] of Object.entries(SERVICE_IMAGES)) await q("update services set image=$2 where slug=$1 and image is null", [slug, img]); // older databases: give services their photos once
  if (Number((await q("select count(*)::int c from users"))[0].c) === 0) {
    let email = process.env.ADMIN_EMAIL?.trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD;
    if (!email || !pw) {
      if (process.env.NODE_ENV === "production") return; // production needs ADMIN_EMAIL + ADMIN_PASSWORD
      email = "owner@arultimate.local"; pw = crypto.randomBytes(9).toString("base64url");
      console.log(`\n[AR Ultimate] Local admin created. Sign in at /admin with  ${email}  /  ${pw}\n[AR Ultimate] Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local to choose your own.\n`);
    }
    await q("insert into users(email,name,role,password_hash) values($1,'Owner','owner',$2)", [email, await hashPassword(pw)]);
  }
}
