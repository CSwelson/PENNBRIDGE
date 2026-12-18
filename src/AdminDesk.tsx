import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";
import { partnerCategories } from "./site";

type Application = {
  id: string;
  company_name: string;
  website: string;
  country: string;
  representative: string;
  business_email: string;
  category: string;
  partnership_type: string;
  service_description: string;
  expects: string;
  offers: string;
  commercial_arrangement: string;
  document_path: string | null;
  status: string;
  verification_status: string;
  admin_note: string | null;
  agreement_note: string | null;
  progress_note: string | null;
  performance_note: string | null;
  registration_note: string | null;
  authorisation_note: string | null;
  licence_note: string | null;
  website_checked: boolean;
  email_checked: boolean;
};

const statuses = ["pending", "under_review", "approved", "rejected", "in_negotiation"];
const checks = ["unverified", "requested", "in_review", "verified", "not_verified"];
const inboxStatuses = ["pending", "under_review", "closed"];
const meetingStatuses = ["pending", "under_review", "approved", "rejected", "in_negotiation"];
const requestStatuses = ["pending", "under_review", "approved", "rejected", "closed"];

export function AdminDesk() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [notices, setNotices] = useState<{ id: string; title: string; detail: string; seen: boolean }[]>([]);
  const [meetings, setMeetings] = useState<{ id: string; company_name: string; business_email: string; preferred_time: string; note: string; status: string }[]>([]);
  const [contacts, setContacts] = useState<{ id: string; name: string; email: string; topic: string; message: string; status: string }[]>([]);
  const [support, setSupport] = useState<{ id: string; topic: string; note: string; status: string }[]>([]);
  const [requests, setRequests] = useState<{ id: string; kind: string; country: string; detail: string; status: string }[]>([]);
  const [people, setPeople] = useState<{ id: string; display_name: string | null; created_at: string }[]>([]);
  const [revenue, setRevenue] = useState<{ id: string; label: string; amount: number; currency: string }[]>([]);
  const [directory, setDirectory] = useState<{ id: string; name: string; verified: boolean }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [category, setCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [fileError, setFileError] = useState("");
  const [directoryNote, setDirectoryNote] = useState("");

  const load = async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) { setAllowed(false); return; }
    const staff = await supabase.from("staff_members").select("user_id").eq("user_id", userId).maybeSingle();
    if (!staff.data) { setAllowed(false); return; }
    setAllowed(true);
    const [apps, notes, meet, inbox, help, reqs, profiles, money, listed] = await Promise.all([
      supabase.from("partnership_applications").select("*").order("created_at", { ascending: false }),
      supabase.from("admin_notices").select("id, title, detail, seen").order("created_at", { ascending: false }).limit(40),
      supabase.from("meeting_requests").select("id, company_name, business_email, preferred_time, note, status").order("created_at", { ascending: false }),
      supabase.from("contact_messages").select("id, name, email, topic, message, status").order("created_at", { ascending: false }),
      supabase.from("support_enquiries").select("id, topic, note, status").order("created_at", { ascending: false }),
      supabase.from("service_requests").select("id, kind, country, detail, status").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, display_name, created_at").order("created_at", { ascending: false }),
      supabase.from("revenue_entries").select("id, label, amount, currency").order("recorded_at", { ascending: false }),
      supabase.from("partner_directory").select("id, name, verified").order("name"),
    ]);
    setApplications((apps.data ?? []) as Application[]);
    setNotices(notes.data ?? []);
    setMeetings(meet.data ?? []);
    setContacts(inbox.data ?? []);
    setSupport(help.data ?? []);
    setRequests(reqs.data ?? []);
    setPeople(profiles.data ?? []);
    setRevenue((money.data ?? []).map((row) => ({ ...row, amount: Number(row.amount) })));
    setDirectory(listed.data ?? []);
  };

  useEffect(() => { load(); }, []);

  const visible = useMemo(() => applications.filter((item) => (category === "all" || item.category === category) && (statusFilter === "all" || item.status === statusFilter)), [applications, category, statusFilter]);
  const current = visible.find((item) => item.id === selected) ?? visible[0] ?? null;

  const saveApplication = async (patch: Partial<Application>) => {
    if (!current) return;
    await supabase.from("partnership_applications").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", current.id);
    load();
  };

  const openDocument = async () => {
    if (!current?.document_path) return;
    setFileError("");
    const signed = await supabase.storage.from("partnership-files").createSignedUrl(current.document_path, 120);
    if (signed.error || !signed.data?.signedUrl) {
      setFileError(signed.error?.message || "The document could not be opened.");
      return;
    }
    window.open(signed.data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const publishDirectory = async () => {
    if (!current || current.verification_status !== "verified") {
      setDirectoryNote("Mark the company verified only after you have reviewed it. A submitted form is not enough.");
      return;
    }
    const existing = directory.find((row) => row.name === current.company_name);
    const saved = existing
      ? await supabase.from("partner_directory").update({ verified: true, category: current.category, country: current.country, note: current.service_description }).eq("id", existing.id)
      : await supabase.from("partner_directory").insert({ name: current.company_name, category: current.category, country: current.country, website: current.website, note: current.service_description, verified: true });
    setDirectoryNote(saved.error ? saved.error.message : "The organisation is listed for signed-in users. Referral fees are still not active.");
    load();
  };

  if (allowed === null) return <p className="share-empty">Checking administrator access.</p>;
  if (!allowed) return <p className="share-empty">This account is not an administrator. Partnership applications stay hidden.</p>;

  const recorded = revenue.reduce<Record<string, number>>((sum, row) => {
    sum[row.currency] = (sum[row.currency] ?? 0) + row.amount;
    return sum;
  }, {});

  return (
    <div className="admin-desk">
      <section className="page-intro">
        <div>
          <div className="eyebrow">Administrator</div>
          <div className="display-title">Partnerships, requests, and the inbox.</div>
          <p className="subtitle">A submitted company stays unverified until you review it. Email sending is not configured. Use the applicant’s email address from your own mail app. Notices appear in this inbox.</p>
        </div>
      </section>
      <div className="metric-grid">
        <div className="metric-card"><small>Applications</small><strong>{applications.length}</strong></div>
        <div className="metric-card"><small>Open requests</small><strong>{requests.filter((row) => row.status !== "closed").length}</strong></div>
        <div className="metric-card"><small>Accounts</small><strong>{people.length}</strong></div>
        <div className="metric-card"><small>Recorded revenue</small><strong>{Object.keys(recorded).length ? Object.entries(recorded).map(([code, value]) => `${code} ${value}`).join(", ") : "None"}</strong></div>
      </div>
      <section className="share-board">
        <div className="section-title">Inbox</div>
        <p className="section-subtitle">New proposals, meetings, documents, support notes, service requests, and status changes land here. This is not an email inbox.</p>
        {notices.length === 0 ? <p className="share-empty">No notice yet.</p> : notices.map((notice) => <button type="button" className="check-row" key={notice.id} onClick={() => supabase.from("admin_notices").update({ seen: true }).eq("id", notice.id).then(load)}><div><strong>{notice.title}</strong><small>{notice.detail}</small></div><span>{notice.seen ? "Seen" : "New"}</span></button>)}
      </section>
      <div className="share-layout">
        <div className="share-board">
          <div className="section-title">Partnership applications</div>
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{partnerCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label>Status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
          {visible.length === 0 ? <p className="share-empty">No proposal matches this filter.</p> : visible.map((item) => <button type="button" className="check-row" key={item.id} onClick={() => setSelected(item.id)}><div><strong>{item.company_name}</strong><small>{item.category} · {item.status}</small></div><span>{item.verification_status}</span></button>)}
        </div>
        {current && (
          <form className="share-form" onSubmit={(event) => event.preventDefault()}>
            <div className="section-title">{current.company_name}</div>
            <p>{current.representative} · <a href={`mailto:${current.business_email}`}>{current.business_email}</a></p>
            <p><a href={current.website} target="_blank" rel="noreferrer">{current.website}</a> · {current.country}</p>
            <p>{current.partnership_type}</p>
            <p>{current.service_description}</p>
            <p><strong>Expects:</strong> {current.expects}</p>
            <p><strong>Offers:</strong> {current.offers}</p>
            <p><strong>Commercial:</strong> {current.commercial_arrangement}</p>
            {current.document_path && <button type="button" className="btn btn-secondary" onClick={openDocument}>Open supporting document</button>}
            {fileError && <p className="auth-error">{fileError}</p>}
            <label>Status<select value={current.status} onChange={(event) => saveApplication({ status: event.target.value })}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Verification<select value={current.verification_status} onChange={(event) => saveApplication({ verification_status: event.target.value })}>{checks.map((item) => <option key={item}>{item}</option>)}</select></label>
            <p className="section-subtitle">Submitting a form never marks a company verified. Review the registration, website, business email, authorisation, and licences first.</p>
            <label>Registration note<input defaultValue={current.registration_note ?? ""} onBlur={(event) => saveApplication({ registration_note: event.target.value })} /></label>
            <label>Authorisation note<input defaultValue={current.authorisation_note ?? ""} onBlur={(event) => saveApplication({ authorisation_note: event.target.value })} /></label>
            <label>Licence note<input defaultValue={current.licence_note ?? ""} onBlur={(event) => saveApplication({ licence_note: event.target.value })} /></label>
            <label><input type="checkbox" checked={current.website_checked} onChange={(event) => saveApplication({ website_checked: event.target.checked })} /> Website reviewed</label>
            <label><input type="checkbox" checked={current.email_checked} onChange={(event) => saveApplication({ email_checked: event.target.checked })} /> Business email reviewed</label>
            <label>Private note<textarea defaultValue={current.admin_note ?? ""} onBlur={(event) => saveApplication({ admin_note: event.target.value })} rows={3} /></label>
            <label>Progress<textarea defaultValue={current.progress_note ?? ""} onBlur={(event) => saveApplication({ progress_note: event.target.value })} rows={2} /></label>
            <label>Signed agreement<textarea defaultValue={current.agreement_note ?? ""} onBlur={(event) => saveApplication({ agreement_note: event.target.value })} rows={2} /></label>
            <label>Performance<textarea defaultValue={current.performance_note ?? ""} onBlur={(event) => saveApplication({ performance_note: event.target.value })} rows={2} /></label>
            <button type="button" className="btn btn-secondary" onClick={publishDirectory}>List as a verified partner</button>
            {directoryNote && <p className="auth-note">{directoryNote}</p>}
          </form>
        )}
      </div>
      <section className="share-board"><div className="section-title">Meeting requests</div>{meetings.length === 0 ? <p className="share-empty">No meeting request yet.</p> : meetings.map((row) => <div className="check-row" key={row.id}><div><strong>{row.company_name}</strong><small>{row.preferred_time} · {row.note}</small></div><a href={`mailto:${row.business_email}`}>Contact</a><select value={row.status} onChange={(event) => supabase.from("meeting_requests").update({ status: event.target.value }).eq("id", row.id).then(load)}>{meetingStatuses.map((item) => <option key={item}>{item}</option>)}</select></div>)}</section>
      <section className="share-board"><div className="section-title">Contact messages</div>{contacts.length === 0 ? <p className="share-empty">No contact message yet.</p> : contacts.map((row) => <div className="check-row" key={row.id}><div><strong>{row.name}</strong><small>{row.topic} · {row.message}</small></div><a href={`mailto:${row.email}`}>Contact</a><select value={row.status} onChange={(event) => supabase.from("contact_messages").update({ status: event.target.value }).eq("id", row.id).then(load)}>{inboxStatuses.map((item) => <option key={item}>{item}</option>)}</select></div>)}</section>
      <section className="share-board"><div className="section-title">Support enquiries</div>{support.length === 0 ? <p className="share-empty">No support note yet.</p> : support.map((row) => <div className="check-row" key={row.id}><div><strong>{row.topic}</strong><small>{row.note}</small></div><select value={row.status} onChange={(event) => supabase.from("support_enquiries").update({ status: event.target.value }).eq("id", row.id).then(load)}>{inboxStatuses.map((item) => <option key={item}>{item}</option>)}</select></div>)}</section>
      <section className="share-board"><div className="section-title">Service requests</div>{requests.length === 0 ? <p className="share-empty">No service request yet.</p> : requests.map((row) => <div className="check-row" key={row.id}><div><strong>{row.kind}</strong><small>{row.country} · {row.detail}</small></div><select value={row.status} onChange={(event) => supabase.from("service_requests").update({ status: event.target.value, updated_at: new Date().toISOString() }).eq("id", row.id).then(load)}>{requestStatuses.map((item) => <option key={item}>{item}</option>)}</select></div>)}</section>
      <section className="share-board"><div className="section-title">Accounts</div>{people.map((row) => <div className="check-row" key={row.id}><div><strong>{row.display_name || "Name not saved"}</strong><small>{row.created_at.slice(0, 10)}</small></div></div>)}</section>
      <section className="share-board"><div className="section-title">Directory</div>{directory.length === 0 ? <p className="share-empty">No organisation is listed.</p> : directory.map((row) => <div className="check-row" key={row.id}><div><strong>{row.name}</strong><small>{row.verified ? "Listed" : "Hidden"}</small></div><button type="button" onClick={() => supabase.from("partner_directory").update({ verified: !row.verified }).eq("id", row.id).then(load)}>{row.verified ? "Hide" : "Show"}</button></div>)}</section>
      <form className="share-form" onSubmit={(event) => { event.preventDefault(); const value = Number(amount); if (!label.trim() || !Number.isFinite(value)) return; supabase.from("revenue_entries").insert({ label: label.trim(), amount: value, currency, note: "Recorded by the administrator. This is not a card payment." }).then(() => { setLabel(""); setAmount(""); load(); }); }}>
        <div className="section-title">Record money actually received</div>
        <p className="section-subtitle">Use this only after a real payment arrives outside the app. PENNBRIDGE does not collect card payments.</p>
        <label>Label<input value={label} onChange={(event) => setLabel(event.target.value)} /></label>
        <label>Amount<input value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" /></label>
        <label>Currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}><option>NGN</option><option>GBP</option><option>USD</option><option>EUR</option></select></label>
        <button className="btn btn-secondary" type="submit">Save record</button>
      </form>
    </div>
  );
}
