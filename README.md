# PENNBRIDGE

PENNBRIDGE is an information, administrative-assistance, and partnership workspace for people who live in one country and have a pension recorded in another. It does not hold pension funds, pay a pension, exchange money, or send money.

Chukwurah Onyekachi Success leads PENNBRIDGE.

The public site is https://pennbridge-qssz.netlify.app/

## What works today

- Sign up, log in, and manage a profile name.
- Save pension records a person types in.
- Compare supported currencies. Rates are a guide, not a bank rate.
- Send and track service requests. A request is not a transfer.
- Send a support note to the administrator inbox.
- Read company, country, contact, terms, privacy, and install pages.
- Submit a partnership proposal or a meeting request.
- Review those applications in the administrator desk.
- Install the site as an app on supported phones and computers.
- Download this source separately from installing the app.

A company is never marked verified just because it submitted a form. The partner directory stays empty until an administrator reviews a company and lists it.

`partnerships@yourdomain.com` is a placeholder. It does not receive mail until a domain and mailbox are set up. The working public address today is the free Netlify site. Partnership proposals and contact messages already arrive in the administrator inbox.

## Run locally

1. Install Node.js 22 and pnpm 10.
2. Copy `.env.example` to `.env`.
3. Put the Supabase project URL and the publishable key in `.env`. Do not put a service role key or a payment secret in this file, and do not prefix a secret with `VITE_`.
4. Install and start:

```bash
pnpm install
pnpm dev
```

The development server uses port 8443.

## Production build

```bash
pnpm build
pnpm preview
```

The built site is written to `dist`.

## Free services

| Service | What it is used for | Free-tier limit to watch |
| --- | --- | --- |
| GitHub | Source code and updates | Public repository storage and Actions minutes on the free plan |
| Netlify | Public website | Free plan bandwidth and build minutes |
| Supabase | Accounts, saved records, partnership inbox, private document bucket | Free projects pause after inactivity, and storage and database size are capped |
| open.er-api.com | Mid-market currency guide already used by the rates page | Public feed, no key. If it does not answer, the saved rate is shown |

No card payment, paid API, or paid hosting is required to open the site.

Supabase free projects can pause if they sit unused. Open the Supabase dashboard and restore the project if sign-in stops working after a long break.

## Deploy

1. Push `main` to https://github.com/CSwelson/PENNBRIDGE
2. Netlify builds with `pnpm build` and publishes `dist`.
3. In Netlify, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` if they are not already set.
4. In Supabase Authentication, set the site URL to the Netlify address so confirmation and password emails return to the live site.

A new public table needs an explicit grant and row security. The partnership tables already follow that rule. Ordinary users cannot read partnership applications.

## Install the app

Installing the app is not the same as downloading the source ZIP.

- Android: open the site in Chrome, open the menu, and choose Install app or Add to Home screen.
- iPhone: open the site in Safari, tap Share, then Add to Home Screen.
- Windows: open the site in Edge or Chrome, open the menu, and choose Install PENNBRIDGE, or Apps, then Install this site as an app.

The install page is `/install`. A browser install button appears only after the production site has been visited and the browser offers installation.

Offline use covers the information pages after they have been opened once on the published site. Sign-in, saved pensions, and form submission need a connection.

## Source ZIP

Download the repository ZIP from GitHub, or use the project ZIP supplied with a release. Then follow the local run steps above.

## Administrator

Only an account listed in `staff_members` can open the administrator desk. The first account created for this project is the current administrator. Ordinary users do not see that desk, and the database refuses their reads of partnership applications.

The desk shows incoming proposals, meeting requests, contact messages, support notes, and service requests. Email delivery is not configured. Notices appear in the administrator inbox. Use the applicant email address from your own mail app.

## Domain and mailbox later

A custom domain is usually a paid yearly purchase. Do not buy one until money is available. Until then, keep using https://pennbridge-qssz.netlify.app/.

When a domain is bought:

1. In Netlify, open Domain management and add the domain you own. HTTPS can be turned on there at no extra Netlify charge.
2. Update `publicSite` in `src/site.ts`, plus the matching addresses in `index.html`, `public/sitemap.xml`, `public/robots.txt`, and `.figma/make/site.json`.
3. In Supabase Authentication, set the site URL to the new domain.
4. Create `partnerships@` on that domain. Zoho Mail Forever Free can send and receive in Zoho’s web and mobile apps, if the free plan is offered in your region. Cloudflare Email Routing can receive mail and forward it to an inbox you already use, but only if the domain uses Cloudflare DNS, and routing does not send replies. Neither service is connected today.
5. After a test message arrives, change `partnershipEmail` in `src/site.ts` and rebuild.

## Still needs approval or a paid service

- A real domain and a working partnership mailbox. The steps above wait until a domain can be paid for.
- Legal review of the terms and privacy pages before a public launch at scale. The pages in the app are a starting note. They are not a lawyer’s document and have not been approved by a regulator. A trusted adult and a qualified person still need to read them. That review cannot be completed inside the app.
- Any pension transfer, payment, or name enquiry. Those need a licensed provider. This app does not do them.
- Card payments, subscriptions, and referral fees. Prices on the plans page are illustrations. Nothing is charged.
- A verified partner directory. No organisation is listed until one is reviewed.
- Search ranking. Indexing is allowed, but a new site is not ranked automatically.
- iPhone installation uses Add to Home Screen. Apple does not show the same install prompt as Android or Windows.

## First paying customers

Start with conversations, not checkout.

1. Speak with people who already have a UK or Nigerian pension record and ask what paperwork they struggle to keep together. Do not ask for account numbers or passwords.
2. Invite a small group to use the free workspace and watch which pages they open.
3. Offer document-preparation help as a reviewed request. Agree a price in writing only after a person has looked at the request. Collect that payment outside the app until a licensed payment setup exists.
4. Approach pension administrators, advisers, and employers with the partnership page. Do not promise a commission or a revenue share until both sides sign one.
5. List a partner only after registration, website, business email, and any required licence have been checked.

Basic pension information stays free.
