import Link from "next/link";
import { notFound } from "next/navigation";
import { q } from "@/lib/db";
import { ActionForm, Field, Submit, ConfirmButton } from "@/components/admin/ui";
import { saveService, deleteService } from "../../../actions";
import { IMAGES, IMAGE_KEYS } from "@/lib/images";
export default async function EditService({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const isNew = id === "new"; const s = isNew ? null : (await q("select * from services where id=$1", [Number(id)]))[0]; if (!isNew && !s) notFound();
  return (<>
    <Link href="/admin/services" className="adm-link">← All services</Link><h1 className="adm-h1">{isNew ? "Add a service" : s!.name}</h1>
    <ActionForm action={saveService} className="adm-form">{!isNew && <input type="hidden" name="id" value={s!.id} />}
      <Field name="name" label="Service name"><input id="name" name="name" defaultValue={s?.name ?? ""} className="input" required /></Field>
      <Field name="short" label="Short label (shown on tabs and the ribbon)"><input id="short" name="short" defaultValue={s?.short ?? ""} className="input" /></Field>
      <Field name="description" label="Description"><textarea id="description" name="description" defaultValue={s?.description ?? ""} className="input" rows={4} /></Field>
      <Field name="image" label="Photo" hint="Shown with the service on the website. “No photo” shows a clean icon plate."><select id="image" name="image" defaultValue={s?.image ?? ""} className="input"><option value="">No photo (icon plate)</option>{IMAGE_KEYS.map((k) => <option key={k} value={k}>{IMAGES[k].label}</option>)}</select></Field>
      <Field name="points" label="What to ask us (one per line)"><textarea id="points" name="points" defaultValue={(s?.points ?? []).join("\n")} className="input" rows={4} /></Field>
      <div className="adm-two"><Field name="status" label="Status"><select id="status" name="status" defaultValue={s?.status ?? "published"} className="input"><option value="published">Live on website</option><option value="draft">Draft (hidden)</option></select></Field>
        <Field name="sort_order" label="Order"><input id="sort_order" name="sort_order" inputMode="numeric" defaultValue={s?.sort_order ?? ""} className="input" /></Field></div>
      <div className="adm-sticky"><Submit>Save</Submit></div></ActionForm>
    {!isNew && <section className="adm-danger"><form action={deleteService}><input type="hidden" name="id" value={s!.id} /><ConfirmButton message={`Delete the service “${s!.name}”?`}>Delete service</ConfirmButton></form></section>}
  </>);
}
