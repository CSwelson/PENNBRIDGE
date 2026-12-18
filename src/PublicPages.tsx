import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "./supabase";
import { go, partnerCategories, partnershipEmail, partnershipTypes, publicSite, sourceRepo, sourceZip } from "./site";

function PublicShell({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · PENNBRIDGE`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", `${title}. PENNBRIDGE keeps overseas pension records close and does not hold or send money.`);
  }, [title]);
  return (
    <div className="public-page">
      <header className="public-bar">
        <button type="button" className="public-brand" onClick={() => go("/")}>PENNBRIDGE</button>
        <nav>
          <button type="button" onClick={() => go("/company")}>Company</button>
          <button type="button" onClick={() => go("/partner")}>Partner</button>
          <button type="button" onClick={() => go("/countries")}>Countries</button>
          <button type="button" onClick={() => go("/contact")}>Contact</button>
          <button type="button" onClick={() => go("/install")}>Install</button>
        </nav>
      </header>
      <main className="public-main">
        <p className="eyebrow">{title}</p>
        {children}
      </main>
      <footer className="public-foot">
        <button type="button" onClick={() => go("/terms")}>Terms</button>
        <button type="button" onClick={() => go("/privacy")}>Privacy</button>
        <span>PENNBRIDGE does not hold or send money.</span>
      </footer>
    </div>
  );
}

export function PartnerPage() {
  return (
    <PublicShell title="Partner With PENNBRIDGE">
      <h1>Partner With PENNBRIDGE</h1>
      <p className="public-lead">PENNBRIDGE helps people keep an overseas pension record in one place and see what an amount is worth where they live. Companies can read the product, inspect the workspace, and propose a partnership. A proposal is not an agreement, and it does not make a company verified.</p>
      <section>
        <h2>What PENNBRIDGE does</h2>
        <p>It stores pension details a person types in, compares supported currencies, and collects requests for administrative help or an introduction. It does not hold funds, pay a pension, or send money.</p>
      </section>
      <section>
        <h2>Problems we aim to solve</h2>
        <ul>
          <li>Pension facts are often split across letters, providers, and countries.</li>
          <li>A person living abroad may not see the home-currency value of an amount they already know.</li>
          <li>Companies that serve international pension customers need a clear place to propose a working relationship.</li>
        </ul>
      </section>
      <section>
        <h2>Target markets</h2>
        <p>The first markets are the United Kingdom and Nigeria. The country list can grow later. Listing a country does not mean pension transfers are available there.</p>
      </section>
      <section>
        <h2>Partnership opportunities</h2>
        <ul>{partnerCategories.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section>
        <h2>Commercial collaboration models</h2>
        <p>These models can be discussed. No commission rate or revenue share is offered until both sides agree it in writing.</p>
        <ul>{partnershipTypes.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <div className="public-actions">
        <button type="button" className="btn btn-primary" onClick={() => document.getElementById("partner-form")?.scrollIntoView({ behavior: "smooth" })}>Become a Partner</button>
        <button type="button" className="btn btn-secondary" onClick={() => document.getElementById("partner-form")?.scrollIntoView({ behavior: "smooth" })}>Propose a Partnership</button>
      </div>
      <PartnershipForm />
      <MeetingForm />
    </PublicShell>
  );
}

function PartnershipForm() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setMessage("");
    setBusy(true);
    let documentPath: string | null = null;
    const file = data.get("document");
    if (file instanceof File && file.size > 0) {
      if (file.size > 5_000_000) {
        setBusy(false);
        setError("Use a PDF, PNG, or JPEG smaller than 5 MB.");
        return;
      }
      const path = `incoming/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
      const uploaded = await supabase.storage.from("partnership-files").upload(path, file, { upsert: false });
      if (uploaded.error) {
        setBusy(false);
        setError(uploaded.error.message);
        return;
      }
      documentPath = path;
    }
    const { error: saveError } = await supabase.from("partnership_applications").insert({
      company_name: String(data.get("company_name") || "").trim(),
      website: String(data.get("website") || "").trim(),
      country: String(data.get("country") || "").trim(),
      representative: String(data.get("representative") || "").trim(),
      business_email: String(data.get("business_email") || "").trim(),
      category: String(data.get("category") || ""),
      partnership_type: String(data.get("partnership_type") || ""),
      service_description: String(data.get("service_description") || "").trim(),
      expects: String(data.get("expects") || "").trim(),
      offers: String(data.get("offers") || "").trim(),
      commercial_arrangement: String(data.get("commercial_arrangement") || "").trim(),
      document_path: documentPath,
    });
    setBusy(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    form.reset();
    setMessage("The proposal is saved for the administrator to review. The company is not verified by submitting this form.");
  };
  return (
    <form id="partner-form" className="share-form public-form" onSubmit={submit}>
      <h2>Propose a partnership</h2>
      <label>Company name<input name="company_name" required minLength={2} maxLength={120} /></label>
      <label>Company website<input name="website" required minLength={4} maxLength={200} placeholder="https://" /></label>
      <label>Country of registration<input name="country" required minLength={2} maxLength={80} /></label>
      <label>Company representative<input name="representative" required minLength={2} maxLength={120} /></label>
      <label>Business email<input name="business_email" type="email" required /></label>
      <label>Business category<select name="category" required defaultValue={partnerCategories[0]}>{partnerCategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <label>Proposed partnership type<select name="partnership_type" required defaultValue={partnershipTypes[0]}>{partnershipTypes.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <label>Description of the proposed service<textarea name="service_description" required minLength={20} maxLength={2000} rows={4} /></label>
      <label>What the company expects from PENNBRIDGE<textarea name="expects" required minLength={10} maxLength={2000} rows={3} /></label>
      <label>What it can offer PENNBRIDGE<textarea name="offers" required minLength={10} maxLength={2000} rows={3} /></label>
      <label>Proposed commercial arrangement<textarea name="commercial_arrangement" required minLength={10} maxLength={2000} rows={3} placeholder="Describe the arrangement. Do not assume a commission." /></label>
      <label>Supporting document, if you have one<input name="document" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" /></label>
      {error && <p className="auth-error">{error}</p>}
      {message && <p className="auth-note">{message}</p>}
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Submitting" : "Submit proposal"}</button>
    </form>
  );
}

function MeetingForm() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setMessage("");
    setBusy(true);
    const { error: saveError } = await supabase.from("meeting_requests").insert({
      company_name: String(data.get("company_name") || "").trim(),
      representative: String(data.get("representative") || "").trim(),
      business_email: String(data.get("business_email") || "").trim(),
      preferred_time: String(data.get("preferred_time") || "").trim(),
      note: String(data.get("note") || "").trim(),
    });
    setBusy(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    form.reset();
    setMessage("The meeting request is saved for the administrator. No calendar invitation has been sent.");
  };
  return (
    <form className="share-form public-form" onSubmit={submit}>
      <h2>Request a meeting</h2>
      <label>Company name<input name="company_name" required minLength={2} /></label>
      <label>Representative<input name="representative" required minLength={2} /></label>
      <label>Business email<input name="business_email" type="email" required /></label>
      <label>Preferred time<input name="preferred_time" required minLength={4} /></label>
      <label>What the meeting is for<textarea name="note" required minLength={10} rows={3} /></label>
      {error && <p className="auth-error">{error}</p>}
      {message && <p className="auth-note">{message}</p>}
      <button className="btn btn-secondary" type="submit" disabled={busy}>{busy ? "Sending" : "Request a meeting"}</button>
    </form>
  );
}

export function CompanyPage() {
  const share = `${publicSite}/company`;
  const linkedIn = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(share)}`;
  return (
    <PublicShell title="Company">
      <h1>PENNBRIDGE</h1>
      <p className="public-lead">An information and administrative-assistance workspace for people with a pension paid from another country. Chukwurah Onyekachi Success leads PENNBRIDGE.</p>
      <section><h2>Product</h2><p>A person can sign in, save pension records they already know, compare currencies, and ask for help. The workspace is free to use. Paid plans are not open.</p></section>
      <section><h2>How it works</h2><ol><li>Create an account with an email and password.</li><li>Add the pension provider, balance, and monthly amount you already know.</li><li>Choose the country where you live and compare the amount.</li><li>Send a request if you want administrative help or an introduction. A person reviews it.</li></ol></section>
      <section><h2>Who it is for</h2><p>People who live in one country and have a pension recorded in another, starting with the United Kingdom and Nigeria. Employers and pension organisations can use the partnership page.</p></section>
      <section><h2>Technology</h2><p>The website is a React app. Accounts and saved records use Supabase. The public site is hosted on Netlify. Currency comparison uses a public mid-market feed when that feed answers. No paid API is required to open the workspace.</p></section>
      <section><h2>Roadmap</h2><p>Next steps are a small group of real users, a domain, reviewed legal pages, and partner conversations. Provider connections, payments, and subscriptions stay closed until the right approval exists.</p></section>
      <section><h2>Contact</h2><p>Use the contact page or the partnership form. The address {partnershipEmail} is a placeholder and does not receive mail yet.</p></section>
      <section><h2>Achievements</h2><p>PENNBRIDGE does not publish user numbers, revenue, partnerships, or regulatory approvals.</p></section>
      <div className="public-actions">
        <a className="btn btn-primary" href="/pennbridge-corporate-profile.html" download>Download corporate profile</a>
        <a className="btn btn-secondary" href={linkedIn} target="_blank" rel="noreferrer">Share on LinkedIn</a>
        <button type="button" className="btn btn-secondary" onClick={() => go("/partner")}>Become a Partner</button>
      </div>
    </PublicShell>
  );
}

export function ContactPage() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    setMessage("");
    setBusy(true);
    const { error: saveError } = await supabase.from("contact_messages").insert({
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      topic: String(data.get("topic") || "").trim(),
      message: String(data.get("message") || "").trim(),
    });
    setBusy(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    form.reset();
    setMessage("The message is saved in the administrator inbox. Email delivery is not configured, so no email was sent.");
  };
  return (
    <PublicShell title="Contact">
      <h1>Contact PENNBRIDGE</h1>
      <p>Send a message here. It is stored for the administrator. {partnershipEmail} is a placeholder until a mailbox is set up.</p>
      <form className="share-form public-form" onSubmit={submit}>
        <label>Name<input name="name" required minLength={2} /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Topic<input name="topic" required minLength={2} /></label>
        <label>Message<textarea name="message" required minLength={10} rows={5} /></label>
        {error && <p className="auth-error">{error}</p>}
        {message && <p className="auth-note">{message}</p>}
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Sending" : "Send message"}</button>
      </form>
    </PublicShell>
  );
}

export function CountriesPage() {
  return (
    <PublicShell title="Countries">
      <h1>Countries and currencies</h1>
      <p>The first markets are the United Kingdom and Nigeria. Other residence countries can be selected so the workspace can grow. A country choice is not a promise that a pension transfer, payment, or advice service is available there.</p>
      <article className="country-card"><h2>United Kingdom · GBP</h2><p>You can record a UK pension you already know and compare the amount where you live. PENNBRIDGE does not confirm a State Pension award or pay the pension.</p></article>
      <article className="country-card"><h2>Nigeria · NGN</h2><p>You can compare pounds with naira and check which Nigerian banks fit a 10-digit account number. That check does not show the account holder’s name, and no money is sent.</p></article>
      <article className="country-card"><h2>Other listed countries</h2><p>Ghana, Kenya, South Africa, the United States, and Canada can be chosen as a place of residence for currency comparison. Transfer services for those countries are not claimed.</p></article>
      <p>Exchange rates are a guide. A bank or provider can use a different rate. PENNBRIDGE does not exchange the money.</p>
    </PublicShell>
  );
}

export function InstallPage({ canInstall, onInstall }: { canInstall: boolean; onInstall: () => void }) {
  return (
    <PublicShell title="Install">
      <h1>Install PENNBRIDGE</h1>
      <p>Installing the app adds PENNBRIDGE to a phone or computer. It is separate from downloading the source code.</p>
      {canInstall && <button type="button" className="btn btn-primary" onClick={onInstall}>Install PENNBRIDGE</button>}
      <section><h2>Android</h2><p>Open this site in Chrome, open the browser menu, and choose Install app or Add to Home screen.</p></section>
      <section><h2>iPhone</h2><p>Open this site in Safari, tap Share, then tap Add to Home Screen.</p></section>
      <section><h2>Windows</h2><p>Open this site in Edge or Chrome, open the browser menu, and choose Install PENNBRIDGE or Apps, then Install this site as an app.</p></section>
      <section><h2>Source code</h2><p>Installing the app and downloading the source are different. The ZIP is the project code. It is not the installed phone or computer app.</p><p><a href={sourceZip}>Download the source ZIP</a> · <a href={sourceRepo}>Open the GitHub repository</a></p></section>
    </PublicShell>
  );
}

export function PublicLegal({ kind }: { kind: "terms" | "privacy" }) {
  const terms = kind === "terms";
  return (
    <PublicShell title={terms ? "Terms" : "Privacy"}>
      <h1>{terms ? "Terms of service" : "Privacy policy"}</h1>
      <p>This is a plain starting note, not a lawyer’s document. A qualified person should review it before the public is invited at scale.</p>
      {terms ? (
        <ul>
          <li>PENNBRIDGE shows pension records you enter, currency maths, and estimates.</li>
          <li>It does not hold money, pay a pension, or act as a pension provider.</li>
          <li>It does not give regulated financial advice or promise a withdrawal.</li>
          <li>Requests for help or introductions are reviewed. They are not completed payments.</li>
          <li>Basic pension information stays free. Paid assistance is not charged yet.</li>
        </ul>
      ) : (
        <ul>
          <li>Sign-up stores a name, email, and password with Supabase.</li>
          <li>Pension records, requests, and settings stay tied to the signed-in account.</li>
          <li>Partnership proposals and contact messages are stored for the administrator.</li>
          <li>The app does not ask for a bank PIN or a pension password.</li>
          <li>Necessary storage keeps you signed in. Optional analytics stay off unless you allow them. No analytics service is connected today.</li>
        </ul>
      )}
    </PublicShell>
  );
}
