import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "./supabase";
import { requestCountries } from "./site";

type RequestRow = { id: string; kind: string; country: string; detail: string; status: string; created_at: string };

const kinds = [
  ["pension_record", "Pension record help"],
  ["document_help", "Document preparation"],
  ["cross_border", "Cross-border service request"],
  ["introduction", "Partner introduction"],
  ["assistance", "Paid assistance enquiry"],
] as const;

export function RequestsPage() {
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [kind, setKind] = useState("cross_border");
  const [country, setCountry] = useState("Nigeria");
  const [detail, setDetail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => {
    supabase.from("service_requests").select("id, kind, country, detail, status, created_at").order("created_at", { ascending: false }).then(({ data }) => setRows((data ?? []) as RequestRow[]));
  };
  useEffect(() => { load(); }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (!userId) { setBusy(false); setError("Log in again, then send the request."); return; }
    const { error: saveError } = await supabase.from("service_requests").insert({ user_id: userId, kind, country, detail: detail.trim() });
    setBusy(false);
    if (saveError) { setError(saveError.message); return; }
    setDetail("");
    setMessage("The request is saved. It is waiting for review. No payment has been taken and no money has moved.");
    load();
  };
  return (
    <>
      <section className="page-intro">
        <div>
          <div className="eyebrow">Requests</div>
          <div className="display-title">Ask for help, then track it.</div>
          <p className="subtitle">A request is an application for review. It is not a transfer, a provider submission, or a paid order.</p>
        </div>
      </section>
      <div className="share-layout">
        <form className="share-form" onSubmit={submit}>
          <label>Request type<select value={kind} onChange={(event) => setKind(event.target.value)}>{kinds.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
          <label>Country<select value={country} onChange={(event) => setCountry(event.target.value)}>{requestCountries.map((item) => <option key={item}>{item}</option>)}</select></label>
          <p className="section-subtitle">Choosing a country does not mean a pension transfer is available there. A request waits for review. No money moves.</p>
          <label>What you need<textarea value={detail} onChange={(event) => setDetail(event.target.value)} required minLength={10} rows={5} /></label>
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-note">{message}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Sending" : "Send request"}</button>
        </form>
        <div className="share-board">
          <div className="section-title">Your requests</div>
          {rows.length === 0 ? <p className="share-empty">No request yet.</p> : rows.map((row) => <div className="check-row" key={row.id}><div><strong>{kinds.find(([id]) => id === row.kind)?.[1] ?? row.kind}</strong><small>{row.country} · {row.detail}</small></div><span>{row.status.replace("_", " ")}</span></div>)}
        </div>
      </div>
    </>
  );
}

export function DirectoryPage({ onRequest }: { onRequest?: () => void }) {
  const [rows, setRows] = useState<{ id: string; name: string; category: string; country: string; note: string | null }[]>([]);
  useEffect(() => {
    supabase.from("partner_directory").select("id, name, category, country, note").eq("verified", true).then(({ data }) => setRows(data ?? []));
  }, []);
  return (
    <>
      <section className="page-intro">
        <div>
          <div className="eyebrow">Introductions</div>
          <div className="display-title">Verified partners</div>
          <p className="subtitle">A partner appears here only after an administrator marks the organisation verified. Referral fees are not active, and no percentage is promised.</p>
        </div>
      </section>
      {rows.length === 0 ? <p className="share-empty">No verified partner is listed yet. You can still send an introduction request from Requests.</p> : rows.map((row) => <article className="country-card" key={row.id}><h2>{row.name}</h2><p>{row.category} · {row.country}</p><p>{row.note}</p>{onRequest && <button type="button" className="btn btn-secondary" onClick={onRequest}>Ask for an introduction</button>}</article>)}
    </>
  );
}

export function MemberSupportPage() {
  const [topic, setTopic] = useState("A pension record");
  const [note, setNote] = useState("");
  const [rows, setRows] = useState<{ id: string; topic: string; note: string; status: string }[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => {
    supabase.from("support_enquiries").select("id, topic, note, status").order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
  };
  useEffect(() => { load(); }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (!userId) { setBusy(false); setError("Log in again, then send the note."); return; }
    const { error: saveError } = await supabase.from("support_enquiries").insert({ user_id: userId, topic, note: note.trim() });
    setBusy(false);
    if (saveError) { setError(saveError.message); return; }
    setNote("");
    setMessage("The note is saved for the administrator. Email is not configured, so no email was sent.");
    load();
  };
  return (
    <>
      <section className="page-intro"><div><div className="eyebrow">Support</div><div className="display-title">Send a note and keep the reply path clear.</div><p className="subtitle">The note reaches the administrator inbox. It does not open a live chat.</p></div></section>
      <div className="share-layout">
        <form className="share-form" onSubmit={submit}>
          <label>Topic<select value={topic} onChange={(event) => setTopic(event.target.value)}><option>A pension record</option><option>Sign-in or password</option><option>A request</option><option>Something else</option></select></label>
          <label>Note<textarea value={note} onChange={(event) => setNote(event.target.value)} required minLength={4} rows={5} /></label>
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-note">{message}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Sending" : "Send to support"}</button>
        </form>
        <div className="share-board">
          <div className="section-title">Your notes</div>
          {rows.length === 0 ? <p className="share-empty">No note sent yet.</p> : rows.map((row) => <div className="check-row" key={row.id}><div><strong>{row.topic}</strong><small>{row.note}</small></div><span>{row.status}</span></div>)}
        </div>
      </div>
    </>
  );
}
