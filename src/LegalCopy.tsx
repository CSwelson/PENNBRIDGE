import { partnershipEmail, publicSite } from "./site";

export function LegalCopy({ kind }: { kind: "terms" | "privacy" }) {
  if (kind === "terms") {
    return (
      <>
        <p>This is a plain starting note for PENNBRIDGE. It is not a lawyer’s document, and it has not been approved by a regulator. A trusted adult and a qualified person should review it before the app is offered to the public at scale or anyone is charged.</p>
        <section>
          <h2>The service</h2>
          <ul>
            <li>PENNBRIDGE is an information and administrative-assistance workspace. It stores pension details a person types in, compares supported currencies, and collects requests for review.</li>
            <li>The public address today is {publicSite}.</li>
            <li>Basic pension information stays free. Paid assistance is not charged yet.</li>
            <li>You must use your own email and password. Do not share them.</li>
          </ul>
        </section>
        <section>
          <h2>What PENNBRIDGE does not do</h2>
          <ul>
            <li>It does not hold pension funds, pay a pension, exchange money, or send money.</li>
            <li>It is not a pension provider, a bank, or a licensed payment company.</li>
            <li>It does not give regulated financial advice, promise a withdrawal, or promise an international transfer.</li>
            <li>A service request, introduction request, or document-help request is an application for review. It is not a completed payment or an official provider submission.</li>
            <li>Choosing a country does not mean a pension transfer is available there.</li>
          </ul>
        </section>
        <section>
          <h2>Accounts and records</h2>
          <ul>
            <li>A pension record is a note of a provider, balance, and monthly amount you already know. It is not a connection to the pension company.</li>
            <li>Currency figures are a guide. A bank or provider can use a different rate.</li>
            <li>Estimates on the retirement planner are illustrations, not a promise of a future balance.</li>
          </ul>
        </section>
        <section>
          <h2>Partnerships and contact</h2>
          <ul>
            <li>A company can read the public pages and submit a partnership proposal or a meeting request.</li>
            <li>Submitting a form does not make a company verified, and it is not a signed agreement.</li>
            <li>No commission rate or revenue share is offered until both sides agree it in writing.</li>
            <li>The address {partnershipEmail} is a placeholder and does not receive mail until a domain and mailbox are set up. Until then, use the contact form or the partnership form.</li>
          </ul>
        </section>
      </>
    );
  }
  return (
    <>
      <p>This is a plain starting note about what PENNBRIDGE stores. It is not a lawyer’s document, and it has not been approved by a regulator. A trusted adult and a qualified person should review it before the app is offered to the public at scale.</p>
      <section>
        <h2>Your account</h2>
        <ul>
          <li>Sign-up stores a name, email, and password with Supabase. The password is not kept in the app as plain text.</li>
          <li>Pension accounts, shares, settings, support notes, and service requests you save are tied to your login. Other ordinary users cannot read those rows.</li>
          <li>The app does not ask for a bank PIN, a one-time bank code, or a pension account password.</li>
          <li>Theme choice stays on this device. Country choice can be saved to your account.</li>
        </ul>
      </section>
      <section>
        <h2>Messages and documents</h2>
        <ul>
          <li>Partnership proposals, meeting requests, and contact messages are stored for the administrator.</li>
          <li>A supporting document uploaded with a partnership proposal is kept in a private store. Only the administrator can open it.</li>
          <li>Support notes and service requests from a signed-in account are stored so the administrator can review them. Email delivery is not configured.</li>
        </ul>
      </section>
      <section>
        <h2>Who can see administrator data</h2>
        <ul>
          <li>Only an account listed as staff can open the administrator desk.</li>
          <li>Ordinary users cannot read partnership applications, meeting requests, or contact messages.</li>
          <li>A company appears in the partner directory only after an administrator marks it verified and lists it.</li>
        </ul>
      </section>
      <section>
        <h2>Storage on this device</h2>
        <ul>
          <li>Necessary storage keeps you signed in and remembers the look you chose.</li>
          <li>Optional analytics stay off unless you allow them. No analytics service is connected today.</li>
          <li>The consent choice is saved on this device. A signed-in account can also store that necessary-storage choice.</li>
        </ul>
      </section>
      <section>
        <h2>Correction or deletion</h2>
        <ul>
          <li>You can change the name on your profile and the pension records you entered.</li>
          <li>To ask for a correction or deletion of a stored message or request, use the contact form on {publicSite}/contact. The request is reviewed by the administrator. It is not sent by email until a mailbox is configured.</li>
        </ul>
      </section>
    </>
  );
}
