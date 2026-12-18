import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Session } from "@supabase/supabase-js";
import { clearPasswordRecovery, onPasswordRecovery, supabase } from "./supabase";
import { AdminDesk } from "./AdminDesk";
import { DirectoryPage, MemberSupportPage, RequestsPage } from "./MemberPages";
import { CompanyPage, ContactPage, CountriesPage, InstallPage, PartnerPage, PublicLegal } from "./PublicPages";
import { listenForInstall, type InstallPrompt } from "./pwa";
import { currentPath, go } from "./site";

const looks = ["light", "dark", "black", "purple", "blue", "green", "gold"] as const;
type Look = (typeof looks)[number];
const darkLooks = new Set<Look>(["dark", "black"]);
function readLook(): Look {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem("pennbridge-look");
  if (looks.includes(saved as Look)) return saved as Look;
  if (saved === "navy" || saved === "emerald") return "green";
  if (saved === "sand") return "gold";
  return window.localStorage.getItem("pennbridge-theme") === "dark" ? "dark" : "light";
}
if (typeof window !== "undefined") {
  const look = readLook();
  document.documentElement.dataset.look = look;
  document.documentElement.dataset.theme = darkLooks.has(look) ? "dark" : "light";
}
import { readCatalog } from "./catalog";

type IconName =
  | "home"
  | "transfer"
  | "wallet"
  | "pension"
  | "family"
  | "bill"
  | "bell"
  | "search"
  | "arrow"
  | "up"
  | "down"
  | "more"
  | "shield"
  | "spark"
  | "chevron"
  | "plus"
  | "send"
  | "card"
  | "headset"
  | "calendar"
  | "target"
  | "chart"
  | "check"
  | "globe"
  | "close"
  | "menu"
  | "doc"
  | "gear";

const paths: Record<IconName, ReactNode> = {
  home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
  transfer: <><path d="M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4" /></>,
  wallet: <><path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h12" /><path d="M16 12h6v4h-6a2 2 0 0 1 0-4Z" /></>,
  pension: <><path d="M4 10h16M5 10v9m4-9v9m6-9v9m4-9v9M3 19h18M12 3 3 7v3h18V7Z" /></>,
  family: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20c.4-4 2.4-6 6-6s5.6 2 6 6M15 15c3.5-.5 5.5 1.2 6 4" /></>,
  bill: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2Z" /><path d="M8 8h8M8 12h8" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
  up: <><path d="m7 10 5-5 5 5M12 5v14" /></>,
  down: <><path d="m7 14 5 5 5-5M12 19V5" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  shield: <><path d="M12 3 4 6v5c0 5.2 3.4 9 8 10 4.6-1 8-4.8 8-10V6Z" /><path d="m9 12 2 2 4-5" /></>,
  spark: <><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5ZM19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7Z" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1ZM20 14h-3v6h2a1 1 0 0 0 1-1ZM17 20c0 1-2 2-4 2" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20V7" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  doc: <><path d="M6 3h8l4 4v14H6Z" /><path d="M14 3v4h4M8 13h8M8 17h6" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" /></>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Button({ children, variant = "primary", icon, onClick, className = "", type = "button", disabled = false }: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  icon?: IconName;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return <button type={type} className={`btn btn-${variant} ${className}`} onClick={onClick} disabled={disabled}>{children}{icon && <Icon name={icon} size={17} />}</button>;
}

function initials(name: string) {
  const letters = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "");
  return letters.join("") || "PB";
}

function presentName(name: string) {
  if (name.includes("@")) return name;
  return name.trim().split(/\s+/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

const navItems: { id: string; label: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "pension", label: "My pensions", icon: "pension" },
  { id: "planner", label: "Retirement planner", icon: "target" },
  { id: "shares", label: "Pension shares", icon: "family" },
  { id: "rates", label: "Rates", icon: "chart" },
  { id: "transfers", label: "Transfers", icon: "transfer" },
  { id: "finance", label: "Everyday finance", icon: "wallet" },
  { id: "bills", label: "Bills & subscriptions", icon: "bill" },
  { id: "family", label: "FamilyBridge", icon: "family" },
  { id: "docs", label: "Guide", icon: "doc" },
  { id: "requests", label: "Requests", icon: "doc" },
  { id: "directory", label: "Partners", icon: "family" },
  { id: "support", label: "Support", icon: "headset" },
  { id: "plans", label: "Plans", icon: "card" },
  { id: "settings", label: "Settings", icon: "gear" },
];

const mobileNavIds = ["overview", "pension", "rates", "transfers", "family"];

const quickActions: { label: string; icon: IconName; page: string; tone: string }[] = [
  { label: "Add a pension", icon: "pension", page: "pension", tone: "mint" },
  { label: "Track a request", icon: "calendar", page: "requests", tone: "blue" },
  { label: "Ask for document help", icon: "card", page: "requests", tone: "gold" },
  { label: "Send family support", icon: "send", page: "transfers", tone: "lavender" },
  { label: "Plan pension shares", icon: "family", page: "shares", tone: "mint" },
  { label: "Check rates", icon: "chart", page: "rates", tone: "blue" },
];

const activity = [
  { name: "UK State Pension", note: "Expected payment • 18 Jul", amount: "+ £921.00", icon: "pension" as IconName, tone: "soft-green", status: "Expected", eventId: "state" },
  { name: "Proof of life", note: "Document uploaded • 17 Jun", amount: "1 file", icon: "card" as IconName, tone: "soft-blue", status: "In review", eventId: "life" },
  { name: "Family support", note: "Transfer • 15 Jun", amount: "− ₦35,000", icon: "family" as IconName, tone: "soft-gold", status: "Completed", eventId: "" },
  { name: "Workplace pension", note: "Next expected • 25 Jun", amount: "£565.00", icon: "pension" as IconName, tone: "soft-purple", status: "Expected", eventId: "workplace" },
];

type Guide = {
  id: string;
  page: "pension" | "family";
  icon: IconName;
  title: string;
  summary: string;
  kicker: string;
  lead: string;
  points: { title: string; copy: string }[];
  note: string;
};

const guides: Guide[] = [
  {
    id: "pension-profile",
    page: "pension",
    icon: "globe",
    title: "Overseas pension profile",
    summary: "Record country of origin, provider, currency and where you now live.",
    kicker: "PensionBridge",
    lead: "A pension profile keeps the facts a provider usually asks for when you live outside the country where the pension was earned. In this demo, Ada’s profile is 75% complete.",
    points: [
      { title: "Where it was earned", copy: "Country of origin, scheme name and the currency the pension is paid in. Ada’s recorded pensions are in GBP." },
      { title: "Who pays it", copy: "The provider name and a reference only you and that provider would recognise. One workplace reference is still missing in this demo." },
      { title: "Where you live now", copy: "Your current country of residence. Ada’s workspace is set to Nigeria, which is why overseas dates and documents sit beside everyday naira records." },
    ],
    note: "A profile in PenniBridge is a personal record. It is not sent to a pension provider, and it does not change a payment.",
  },
  {
    id: "payment-calendar",
    page: "pension",
    icon: "calendar",
    title: "Payment calendar",
    summary: "See expected dates across providers without presenting them as guaranteed.",
    kicker: "PensionBridge",
    lead: "The calendar collects expected dates so you can see what is coming. Dates in this demo are illustrative. Only your provider can confirm that a payment will arrive.",
    points: [
      { title: "What an expected date means", copy: "It is the date recorded from a statement or letter. The next workplace date shown for Ada is 25 June, and the UK State Pension date is 18 July." },
      { title: "More than one provider", copy: "UK State Pension and the workplace pension stay on the same calendar, each with its own amount and currency." },
      { title: "What it will not do", copy: "The calendar does not move money, chase a late payment, or mark a payment as received until a verified record says so." },
    ],
    note: "Expected amounts in this workspace, including £1,486.40 a month, are examples. They are not a forecast from a provider.",
  },
  {
    id: "life-certificate",
    page: "pension",
    icon: "card",
    title: "Life-certificate documents",
    summary: "Track proof-of-life and other documents often needed while living abroad.",
    kicker: "PensionBridge",
    lead: "Some providers ask people living abroad for a proof-of-life, or life certificate, before they continue payments. PenniBridge keeps the file, the review status and the deadline in one place.",
    points: [
      { title: "The file on Ada’s record", copy: "One proof-of-life document was uploaded on 17 June. Its status is “In review”, not accepted." },
      { title: "The deadline", copy: "The provider deadline shown in this demo is 30 June. Penny flags it because the review is still open." },
      { title: "What happens next", copy: "In a live workspace you would replace or add a file, then wait for the provider. PenniBridge does not approve the document for them." },
    ],
    note: "Uploading a document here does not submit it to a pension provider. Assistance requests are not official filings.",
  },
  {
    id: "permissions",
    page: "family",
    icon: "family",
    title: "Permission controls",
    summary: "Share only the information each trusted person needs.",
    kicker: "FamilyBridge",
    lead: "FamilyBridge is for letting a trusted person see selected information. Access starts with an invitation from you, and it stays limited to what you turn on.",
    points: [
      { title: "An invitation, not a login share", copy: "You send a secure invitation. The other person does not receive your password or a copy of the whole workspace." },
      { title: "Choose the view", copy: "You might share a pension calendar, a household goal, or neither. Each person can have a different set of permissions." },
      { title: "Change it later", copy: "You can narrow or remove access at any time. Removing access takes effect for the next time they open FamilyBridge." },
    ],
    note: "Family members never receive automatic access to money or the ability to start a transfer.",
  },
  {
    id: "shared-goals",
    page: "family",
    icon: "target",
    title: "Shared goals",
    summary: "Coordinate selected household budgets and family support.",
    kicker: "FamilyBridge",
    lead: "Shared goals let a household look at the same target without pooling control of the account. Amounts on the Everyday finance page, such as the emergency fund, can be the source of a shared view.",
    points: [
      { title: "One target, two viewers", copy: "You pick the goal. A family member you invite can see the target and the progress, such as ₦278k of a ₦500k emergency fund." },
      { title: "Support stays visible", copy: "Family support already appears in spending, including the ₦35,000 transfer on 15 June. A shared goal can sit beside that record so everyone sees the same plan." },
      { title: "The owner still edits", copy: "Only the account owner can change the target, add money records, or close the goal. Viewers cannot edit those figures." },
    ],
    note: "A shared goal is a view of records you already keep. It does not create a joint account.",
  },
  {
    id: "explicit-approval",
    page: "family",
    icon: "shield",
    title: "Explicit approval",
    summary: "Sensitive actions always remain with the account owner.",
    kicker: "FamilyBridge",
    lead: "Anything that could move money or change who can see your records waits for you. A family member can ask. They cannot approve it on your behalf.",
    points: [
      { title: "Transfers", copy: "The transfer flow still asks the account owner to review the amount, the fee and the recipient before anything is marked ready. Chidi Okafor is a saved beneficiary, not a person who can send." },
      { title: "New access", copy: "Inviting someone else, or widening what they can see, is a sensitive action. It stays on your confirmation screen." },
      { title: "A clear stop", copy: "If you decline, nothing changes. The demo never shows a completed money movement without that confirmation step." },
    ],
    note: "PenniBridge does not give family members a way to approve payments, documents, or access changes for you.",
  },
];

const places = [
  { id: "NG", country: "Nigeria", currency: "NGN" },
  { id: "GH", country: "Ghana", currency: "GHS" },
  { id: "KE", country: "Kenya", currency: "KES" },
  { id: "ZA", country: "South Africa", currency: "ZAR" },
  { id: "US", country: "United States", currency: "USD" },
  { id: "CA", country: "Canada", currency: "CAD" },
  { id: "GB", country: "United Kingdom", currency: "GBP" },
] as const;

type PlaceId = (typeof places)[number]["id"];
type Place = (typeof places)[number];

const fallbackRates: Record<string, number> = {
  GBP: 1,
  NGN: 1742.956587,
  GHS: 15.354713,
  KES: 167.296281,
  ZAR: 22.622079,
  USD: 1.283929,
  CAD: 1.851668,
  EUR: 1.19395,
  EGP: 64.8,
  BRL: 7.15,
  INR: 108.4,
  AED: 4.71,
  SGD: 1.72,
  JPY: 192.4,
  AUD: 1.96,
  CHF: 1.13,
};

const currencies = [
  { code: "GBP", name: "British pound", country: "United Kingdom" },
  { code: "EUR", name: "Euro", country: "Europe" },
  { code: "NGN", name: "Nigerian naira", country: "Nigeria" },
  { code: "USD", name: "US dollar", country: "United States" },
  { code: "GHS", name: "Ghanaian cedi", country: "Ghana" },
  { code: "KES", name: "Kenyan shilling", country: "Kenya" },
  { code: "ZAR", name: "South African rand", country: "South Africa" },
  { code: "CAD", name: "Canadian dollar", country: "Canada" },
  { code: "AUD", name: "Australian dollar", country: "Australia" },
  { code: "JPY", name: "Japanese yen", country: "Japan" },
  { code: "CHF", name: "Swiss franc", country: "Switzerland" },
] as const;

type CurrencyCode = (typeof currencies)[number]["code"];
const INCOMING_EUR = 250;

function crossRate(rates: Record<string, number>, from: string, to: string) {
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) return 1;
  return toRate / fromRate;
}

const MONTHLY_GBP = 1486.4;
const WORKPLACE_GBP = 565;
const STATE_GBP = 921;

const pensionEvents = [
  {
    id: "workplace",
    day: "25",
    month: "JUN",
    when: "25 June",
    title: "Workplace pension",
    kind: "payment" as const,
    gbp: WORKPLACE_GBP,
    provider: "Workplace scheme · United Kingdom",
    status: "Expected",
    summary: "This is the next amount recorded on the workplace pension. The date is expected, not a payment that has already arrived.",
    rows: [
      ["Check the profile", "One provider reference is still missing. The amount stays illustrative until that record is complete."],
      ["Who confirms it", "The pension scheme confirms the real payment. Opening this check does not collect the money."],
    ],
  },
  {
    id: "life",
    day: "30",
    month: "JUN",
    when: "30 June",
    title: "Proof of life",
    kind: "deadline" as const,
    gbp: null,
    provider: "Document uploaded 17 June · still in review",
    status: "Needs a look",
    summary: "Providers often ask for proof of life when you live outside the country that pays the pension. This file is recorded here, and the review is still open.",
    rows: [
      ["File status", "Uploaded, not accepted. The deadline shown for this demo is 30 June."],
      ["What this does not do", "It does not send the document to the provider or approve the pension."],
    ],
  },
  {
    id: "state",
    day: "18",
    month: "JUL",
    when: "18 July",
    title: "UK State Pension",
    kind: "payment" as const,
    gbp: STATE_GBP,
    provider: "UK State Pension · paid in pounds",
    status: "Expected",
    summary: "The later of the two recorded pensions. It stays in pounds, with a local figure beside it so you can see what it is worth where you live.",
    rows: [
      ["Check the date", "Match it with the latest letter or statement. This screen does not update the provider."],
      ["Local value", "The second figure follows the live rate, so it can change when the rate changes."],
    ],
  },
];

type PensionEvent = (typeof pensionEvents)[number];

function formatMoney(amount: number, currency: string, digits = currency === "NGN" || currency === "KES" || currency === "JPY" ? 0 : 2) {
  const number = new Intl.NumberFormat("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount);
  if (currency === "CAD") return `CA$${number}`;
  if (currency === "KES") return `KSh${number}`;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}

const residenceZone: Record<string, string> = {
  NG: "Africa/Lagos",
  GH: "Africa/Accra",
  KE: "Africa/Nairobi",
  ZA: "Africa/Johannesburg",
  US: "America/New_York",
  CA: "America/Toronto",
  GB: "Europe/London",
};

function clockStamp(stamp: string | null, timeZone: string) {
  if (!stamp) return "";
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return stamp;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }).format(date);
}

function sameRates(left: Record<string, number>, right: Record<string, number>) {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  if (leftKeys.length !== rightKeys.length) return false;
  return rightKeys.every((key) => left[key] === right[key]);
}

function rateStatus(live: boolean, updated: string | null, checkedAt: string | null, placeId: string, country: string) {
  const zone = residenceZone[placeId] ?? "Africa/Lagos";
  if (!live) return "Saved rate. The live rate is unavailable.";
  const checked = checkedAt ? `checked ${clockStamp(checkedAt, zone)}` : "waiting for the first check";
  const dated = updated ? `published ${clockStamp(updated, zone)}` : "published time not supplied";
  return `Live rate · ${checked} in ${country} · ${dated}`;
}

function useFxRate() {
  const [rates, setRates] = useState(fallbackRates);
  const [updated, setUpdated] = useState<string | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback((signal?: AbortSignal, quiet = false) => {
    if (!quiet) setLoading(true);
    fetch("https://open.er-api.com/v6/latest/GBP", { signal })
      .then((response) => response.json())
      .then((data: { result?: string; rates?: Record<string, number>; time_last_update_utc?: string }) => {
        if (signal?.aborted || data.result !== "success" || !data.rates?.GBP) return;
        const next = { ...fallbackRates, ...data.rates };
        const stamp = data.time_last_update_utc ?? null;
        setRates((current) => (sameRates(current, next) ? current : next));
        setUpdated((current) => (current === stamp ? current : stamp));
        setCheckedAt(new Date().toISOString());
        setLive(true);
      })
      .catch((error: { name?: string }) => {
        if (error?.name === "AbortError") return;
      })
      .finally(() => {
        if (!quiet && !signal?.aborted) setLoading(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    const timer = window.setInterval(() => load(undefined, true), 60_000);
    const onReturn = () => {
      if (document.visibilityState === "visible") load(undefined, true);
    };
    document.addEventListener("visibilitychange", onReturn);
    readCatalog<{ currency: string; per_gbp: number }>("fx_fallback_rates").then((rows) => {
      if (!rows) return;
      const saved: Record<string, number> = {};
      rows.forEach((row) => { saved[row.currency] = Number(row.per_gbp); });
      setRates((current) => ({ ...saved, ...current }));
    });
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [load]);

  return { rates, updated, checkedAt, live, loading, refresh: () => load() };
}

type FxRate = ReturnType<typeof useFxRate>;

const destinations = [
  { id: "NG", country: "Nigeria", currency: "NGN", continent: "Africa" },
  { id: "GH", country: "Ghana", currency: "GHS", continent: "Africa" },
  { id: "KE", country: "Kenya", currency: "KES", continent: "Africa" },
  { id: "ZA", country: "South Africa", currency: "ZAR", continent: "Africa" },
  { id: "EG", country: "Egypt", currency: "EGP", continent: "Africa" },
  { id: "GB", country: "United Kingdom", currency: "GBP", continent: "Europe" },
  { id: "DE", country: "Germany", currency: "EUR", continent: "Europe" },
  { id: "FR", country: "France", currency: "EUR", continent: "Europe" },
  { id: "US", country: "United States", currency: "USD", continent: "North America" },
  { id: "CA", country: "Canada", currency: "CAD", continent: "North America" },
  { id: "BR", country: "Brazil", currency: "BRL", continent: "South America" },
  { id: "IN", country: "India", currency: "INR", continent: "Asia" },
  { id: "AE", country: "United Arab Emirates", currency: "AED", continent: "Asia" },
  { id: "SG", country: "Singapore", currency: "SGD", continent: "Asia" },
  { id: "JP", country: "Japan", currency: "JPY", continent: "Asia" },
  { id: "AU", country: "Australia", currency: "AUD", continent: "Oceania" },
] as const;

type DestinationId = (typeof destinations)[number]["id"];
type RealBank = { code: string; name: string };

const nigerianBanks: RealBank[] = [
  { code: "044", name: "Access Bank" },
  { code: "023", name: "Citibank Nigeria" },
  { code: "050", name: "Ecobank Nigeria" },
  { code: "070", name: "Fidelity Bank" },
  { code: "011", name: "First Bank of Nigeria" },
  { code: "214", name: "First City Monument Bank" },
  { code: "058", name: "Guaranty Trust Bank" },
  { code: "030", name: "Heritage Bank" },
  { code: "301", name: "Jaiz Bank" },
  { code: "082", name: "Keystone Bank" },
  { code: "076", name: "Polaris Bank" },
  { code: "101", name: "Providus Bank" },
  { code: "221", name: "Stanbic IBTC Bank" },
  { code: "068", name: "Standard Chartered" },
  { code: "232", name: "Sterling Bank" },
  { code: "100", name: "SunTrust Bank" },
  { code: "102", name: "Titan Trust Bank" },
  { code: "032", name: "Union Bank" },
  { code: "033", name: "United Bank for Africa" },
  { code: "215", name: "Unity Bank" },
  { code: "035", name: "Wema Bank" },
  { code: "057", name: "Zenith Bank" },
];

const NUBAN_WEIGHTS = [3, 7, 3, 3, 7, 3, 3, 7, 3, 3, 7, 3];

function nubanFits(code: string, account: string) {
  if (!/^\d{3}$/.test(code) || !/^\d{10}$/.test(account)) return false;
  const digits = `${code}${account.slice(0, 9)}`;
  const sum = NUBAN_WEIGHTS.reduce((total, weight, index) => total + Number(digits[index]) * weight, 0);
  const check = (10 - (sum % 10)) % 10;
  return check === Number(account[9]);
}

const ABOUT = "PENNBRIDGE is for people who live in one country and have a pension paid from another. It keeps the next expected payment, the amount in pounds, and what that amount is worth where you live. You can compare currencies, check proof-of-life dates, and see which Nigerian banks a 10-digit account number can belong to. The app shows those figures. It does not hold money, exchange it, or pay a bank.";

function PlaceSelect({ value, onChange, label, options = places }: { value: PlaceId; onChange: (id: PlaceId) => void; label: string; options?: readonly Place[] }) {
  return (
    <div className="place-select">
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value as PlaceId)}>
        {options.map((item) => <option key={item.id} value={item.id}>{item.country}</option>)}
      </select>
      <Icon name="chevron" size={14} />
    </div>
  );
}

function CountryField({ value, onChange, options = [...destinations] }: { value: string; onChange: (id: string) => void; options?: { id: string; country: string; currency: string; continent: string }[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const current = options.find((item) => item.id === value) ?? options[0];
  const needle = query.trim().toLowerCase();
  const shown = options.filter((item) => `${item.country} ${item.currency} ${item.continent}`.toLowerCase().includes(needle));
  const continents = [...new Set(shown.map((item) => item.continent))];
  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
    setQuery("");
  };
  return (
    <div className="picker">
      <button type="button" className="select-field picker-trigger" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen((openNow) => !openNow)}>
        <span className="flag">{current.id}</span>
        <span><small>{current.continent}</small><strong>{current.country}</strong></span>
        <Icon name="chevron" size={16} />
      </button>
      {open && (
        <>
          <button type="button" className="picker-backdrop" aria-label="Close country list" onClick={() => setOpen(false)} />
          <div className="picker-menu" role="listbox" aria-label="Country receiving the money">
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search country or continent" aria-label="Search country" autoFocus />
            {continents.map((continent) => (
              <div key={continent} className="picker-group">
                <span>{continent}</span>
                {shown.filter((item) => item.continent === continent).map((item) => (
                  <button type="button" key={item.id} role="option" aria-selected={item.id === value} className={item.id === value ? "active" : ""} onClick={() => choose(item.id)}>
                    <span className="flag">{item.id}</span>
                    <span><strong>{item.country}</strong><small>{item.currency}</small></span>
                    {item.id === value && <Icon name="check" size={16} />}
                  </button>
                ))}
              </div>
            ))}
            {shown.length === 0 && <p className="picker-empty">No country matches that search.</p>}
          </div>
        </>
      )}
    </div>
  );
}

function BankSheet({ banks, selectedCode, onClose, onPick }: { banks: RealBank[]; selectedCode: string | null; onClose: () => void; onPick: (code: string) => void }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = banks.filter((bank) => `${bank.name} ${bank.code}`.toLowerCase().includes(needle));
  return (
    <div className="modal-backdrop">
      <div className="bank-sheet" role="dialog" aria-label="Banks that fit this account number">
        <button type="button" className="sheet-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        <div className="eyebrow">Nigeria</div>
        <div className="modal-title">Banks for this number</div>
        <p>These are the real banks whose code fits this account number. The same number can fit more than one bank. The account holder’s name comes from a licensed name enquiry, which is not connected here.</p>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search banks" aria-label="Search banks" autoFocus />
        <div className="sheet-list">
          {shown.map((bank) => (
            <button type="button" key={bank.code} className={bank.code === selectedCode ? "selected" : ""} onClick={() => onPick(bank.code)}>
              <span className="recipient-avatar">{initials(bank.name)}</span>
              <span><strong>{bank.name}</strong><small>Bank code {bank.code}</small></span>
              {bank.code === selectedCode && <Icon name="check" size={16} />}
            </button>
          ))}
          {shown.length === 0 && <p className="picker-empty">No bank matches that search.</p>}
        </div>
      </div>
    </div>
  );
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`logo-wrap ${compact ? "compact" : ""}`} aria-label="PENNBRIDGE. Your future. Your pension. Your control.">
      <div className="logo-lockup">
        <img className="logo-mark" src="/logo.svg" alt="" />
        <span className="logo-word"><span className="logo-pen">PENN</span><span className="logo-bridge-word">BRIDGE</span></span>
      </div>
      {!compact && <small className="logo-motto">Your future. Your pension. Your control.</small>}
    </div>
  );
}

function Sidebar({ page, setPage, accountName, onAccount, onSupport }: { page: string; setPage: (page: string) => void; accountName: string | null; onAccount: () => void; onSupport: () => void }) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav className="side-nav" aria-label="Main navigation">
        <div className="nav-label">Workspace</div>
        {navItems.map((item) => (
          <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
            <Icon name={item.icon} size={19} /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="side-bottom">
        <div className="support-card">
          <div className="support-icon"><Icon name="headset" size={19} /></div>
          <div className="support-title">Need a hand?</div>
          <div className="support-copy">Send a note to the administrator. There is no live support desk.</div>
          <button onClick={onSupport}>Get support <Icon name="arrow" size={14} /></button>
        </div>
        <button className="user-card" onClick={onAccount}>
          <div className="avatar">{accountName ? initials(accountName) : "AO"}</div>
          <span><strong>{accountName ?? "Sign in"}</strong><small>{accountName ? "Your profile" : "Open your account"}</small></span>
          <Icon name="more" size={18} />
        </button>
      </div>
    </aside>
  );
}

const appTimeZone = "America/New_York";

function easternName(date: Date) {
  const zone = new Intl.DateTimeFormat("en-US", { timeZone: appTimeZone, timeZoneName: "short" }).formatToParts(date).find((part) => part.type === "timeZoneName")?.value;
  return zone === "EDT" ? "EDT" : "EST";
}

function easternStamp(value: string) {
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: appTimeZone });
}

function useLocalClock() {
  const [now, setNow] = useState(() => new Date());
  const timeZone = appTimeZone;
  useEffect(() => {
    const read = () => {
      setNow(new Date());
    };
    read();
    let timer = 0;
    const schedule = () => {
      const wait = 60000 - (Date.now() % 60000) + 50;
      timer = window.setTimeout(() => {
        read();
        schedule();
      }, wait);
    };
    schedule();
    const onReturn = () => {
      if (document.visibilityState === "visible") read();
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", read);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", read);
    };
  }, []);
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }).format(now);
  const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone }).format(now);
  const city = easternName(now);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone }).format(now));
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return { time, date, city, hello, timeZone };
}

function LocalClock() {
  const clock = useLocalClock();
  return (
    <time className="local-clock" aria-label={`${clock.time} in ${clock.city}`}>
      <strong>{clock.time}</strong>
      <small>{clock.city}</small>
    </time>
  );
}

const finder = [
  { title: "Overview", detail: "Home, date, and profile progress", page: "overview" },
  { title: "My pensions", detail: "Add a provider and an amount you already know", page: "pension" },
  { title: "Retirement planner", detail: "Estimate a future balance", page: "planner" },
  { title: "Pension shares", detail: "Plan an amount to set aside. Nothing is sent.", page: "shares" },
  { title: "Rates", detail: "Live currency rates, checked every minute", page: "rates" },
  { title: "Transfers", detail: "See a figure. PENNBRIDGE does not send money.", page: "transfers" },
  { title: "Everyday finance", detail: "Spending notes", page: "finance" },
  { title: "Bills and subscriptions", detail: "Renewals", page: "bills" },
  { title: "FamilyBridge", detail: "Family plans", page: "family" },
  { title: "Guide", detail: "How a page works", page: "docs" },
  { title: "Plans", detail: "Free to use. Paid plans are not open.", page: "plans" },
  { title: "Settings", detail: "Appearance, country, and password", page: "settings" },
  { title: "Appearance", detail: "Light, dark, black, purple, blue, green, or gold", page: "settings" },
  { title: "Support", detail: "Send a note to the administrator", page: "support" },
  { title: "Requests", detail: "Ask for help and track the request", page: "requests" },
  { title: "Partners", detail: "Verified organisations, when any are listed", page: "directory" },
  { title: "Dark theme", detail: "Open Settings and choose Dark", page: "settings" },
  { title: "Light theme", detail: "Open Settings and choose Light", page: "settings" },
  { title: "Password", detail: "Choose a new password", page: "settings" },
  { title: "Profile", detail: "Your name and sign out", page: "account" },
];

function Header({ page, title, setMobileOpen, onNotice, signedInName, onSignUp, onAccount, onSettings, onOpenPage }: { page: string; title?: string; setMobileOpen: (open: boolean) => void; onNotice: (target: string) => void; signedInName: string | null; onSignUp: () => void; onAccount: () => void; onSettings: () => void; onOpenPage: (page: string) => void }) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [read, setRead] = useState<string[]>([]);
  const { accounts, ready } = usePensionAccounts();
  const noticeRows = !ready ? [] : accounts.length === 0 ? [{ id: "add-pension", title: "Add your first pension", detail: "Sample dates stay on the overview until you save a provider and an amount.", target: "pension", when: "Now" }] : accounts.map((account) => ({ id: account.id, title: account.provider.trim() || "Pension saved", detail: `${formatMoney(account.balance, account.currency)} on record · ${formatMoney(account.monthly_contribution, account.currency)} a month. This is what you typed in.`, target: "pension", when: "Saved" }));
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const unread = noticeRows.filter((item) => !read.includes(item.id)).length;
  const needle = query.trim().toLowerCase();
  const found = finder.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(needle)).slice(0, 8);
  const resolvedTitle = title || navItems.find((item) => item.id === page)?.label || "Overview";
  const pick = (id: string, target: string) => {
    setRead((current) => current.includes(id) ? current : [...current, id]);
    setOpen(false);
    onNotice(target);
  };
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
      <div className="mobile-logo"><Logo compact /></div>
      <div className="page-title">{resolvedTitle}</div>
      <div className="top-actions">
        <LocalClock />
        <div className="search-wrap">
          <button type="button" className="search-button" aria-expanded={searchOpen} onClick={() => setSearchOpen(true)}><Icon name="search" size={18} /><span>Search anything</span><kbd>Ctrl K</kbd></button>
          {searchOpen && <div className="search-panel" role="dialog" aria-label="Search the app">
            <input autoFocus value={query} placeholder="Try settings, rates, pension, or password" aria-label="Search the app" onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") setSearchOpen(false); if (event.key === "Enter" && found[0]) { onOpenPage(found[0].page); setSearchOpen(false); setQuery(""); } }} />
            <div className="search-results">
              {found.map((item) => <button type="button" key={item.title} onClick={() => { onOpenPage(item.page); setSearchOpen(false); setQuery(""); }}><strong>{item.title}</strong><span>{item.detail}</span></button>)}
              {found.length === 0 && <p>Nothing in the app matches that. Try settings, rates, or pension.</p>}
            </div>
            <button type="button" className="search-close" onClick={() => setSearchOpen(false)}>Close</button>
          </div>}
        </div>
        <div className="note-wrap" onMouseLeave={() => setOpen(false)}>
          <button className="icon-button" aria-label="Notifications" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="bell" size={20} />{unread > 0 && <i />}</button>
          {open && <div className="note-panel"><div className="note-head"><strong>Notifications</strong><span>{unread === 0 ? "All seen" : `${unread} new`}</span></div>{noticeRows.map((item) => <button key={item.id} className={read.includes(item.id) ? "seen" : ""} onClick={() => pick(item.id, item.target)}><strong>{item.title}</strong><span>{item.detail}</span><small>{item.when}</small></button>)}</div>}
        </div>
        {signedInName ? null : <Button className="signup-button" onClick={onSignUp}>Sign up</Button>}
        <button type="button" className="icon-button" aria-label="Settings" title="Settings, light and dark" onClick={onSettings}><Icon name="gear" size={20} /></button>
        <button type="button" className="header-avatar" onClick={onAccount} aria-label={signedInName ? `Open profile for ${signedInName}` : "Open account"} title={signedInName ?? "Account"}>{signedInName ? initials(signedInName) : "AO"}</button>
      </div>
    </header>
  );
}

function SignUpModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password.length < 6) {
      setError("Use at least 6 characters for the password.");
      return;
    }
    setBusy(true);
    const { data, error: signError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { display_name: name.trim() },
        emailRedirectTo: window.location.origin,
      },
    });
    setBusy(false);
    if (signError) {
      setError(signError.message);
      return;
    }
    if (data.session) {
      onClose();
      return;
    }
    setMessage(`Check ${email.trim()} and open the confirmation link. Your account is created, and no money moves.`);
  };
  return (
    <div className="modal-backdrop">
      <form className="auth-modal" onSubmit={submit}>
        <button type="button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        <div className="eyebrow">PenniBridge</div>
        <div className="modal-title">Create your account</div>
        <p>Sign up with your email. Pension figures on this screen stay a demo, and PenniBridge does not hold or send money.</p>
        <label>Name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></label>
        <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={6} required /></label>
        {error && <p className="auth-error">{error}</p>}
        {message && <p className="auth-note">{message}</p>}
        <Button type="submit" className="full-button" disabled={busy}>{busy ? "Creating account" : "Sign up"}</Button>
      </form>
    </div>
  );
}

function AccountPage({ session, onSignUp }: { session: Session | null; onSignUp: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const metaName = session?.user.user_metadata?.display_name;
  const [profileName, setProfileName] = useState<string | null>(null);
  useEffect(() => {
    if (!session) {
      setProfileName(null);
      return;
    }
    supabase.from("profiles").select("display_name").eq("id", session.user.id).maybeSingle().then(({ data }) => {
      setProfileName(typeof data?.display_name === "string" && data.display_name.trim() ? data.display_name : null);
    });
  }, [session]);
  const rawName = profileName || (typeof metaName === "string" && metaName.trim() ? metaName : null) || session?.user.email || null;
  const name = rawName ? presentName(rawName) : null;
  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    const { error: signError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signError) setError(signError.message);
  };
  const logOut = async () => {
    setBusy(true);
    const { error: signError } = await supabase.auth.signOut();
    setBusy(false);
    if (signError) setError(signError.message);
  };
  if (session && name) {
    return (
      <>
        <DemoNotice />
        <section className="account-card">
          <div className="header-avatar account-mark" aria-hidden="true">{initials(name)}</div>
          <div className="eyebrow">Your profile</div>
          <div className="display-title">{name}</div>
          <p>{session.user.email}</p>
          <p>This is the account signed in on this device. Pension figures are the records you enter. No money moves.</p>
          <form className="share-form" onSubmit={async (event) => { event.preventDefault(); const next = new FormData(event.currentTarget).get("display_name"); if (typeof next !== "string" || !next.trim()) return; const saved = await supabase.from("profiles").update({ display_name: next.trim() }).eq("id", session.user.id); if (saved.error) setError(saved.error.message); else setProfileName(next.trim()); }}>
            <label>Name<input name="display_name" defaultValue={name} required maxLength={80} /></label>
            <Button type="submit">Save name</Button>
          </form>
          {error && <p className="auth-error">{error}</p>}
          <div className="account-actions"><Button onClick={logOut} disabled={busy}>{busy ? "Signing out" : "Log out"}</Button></div>
        </section>
      </>
    );
  }
  return (
    <>
      <DemoNotice />
      <form className="account-card" onSubmit={signIn}>
        <div className="eyebrow">Your profile</div>
        <div className="display-title">Sign in</div>
        <p>Use the email and password from your PenniBridge account. You can also create one.</p>
        <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
        <ForgotPassword email={email} />
        {error && <p className="auth-error">{error}</p>}
        <div className="account-actions">
          <Button type="submit" disabled={busy}>{busy ? "Signing in" : "Sign in"}</Button>
          <Button variant="secondary" onClick={onSignUp}>Sign up</Button>
        </div>
      </form>
    </>
  );
}

const MOTTO = "Your future. Your pension. Your control.";

function DocsPage({ onBack }: { onBack?: () => void }) {
  return (
    <article className={onBack ? "docs docs-standalone" : "docs"}>
      {onBack && <button className="back-link" onClick={onBack}><Icon name="arrow" size={14} /> Back to the lobby</button>}
      <div className="eyebrow">Documentation</div>
      <div className="display-title">About PENNBRIDGE</div>
      <p className="docs-lead">{ABOUT}</p>
      <section>
        <h2>What it does</h2>
        <ul>
          <li>Shows the next expected pension date and the recorded amount in pounds.</li>
          <li>Shows what that amount is worth in the currency of the country where you live, with a live rate when one is available.</li>
          <li>Lets you compare currencies and review a proof-of-life date.</li>
          <li>Lets you type a Nigerian account number and see the real banks that number can belong to.</li>
        </ul>
      </section>
      <section>
        <h2>Start</h2>
        <ol>
          <li>From the lobby, choose Sign up and create an account with your name, email, and a password of at least 6 characters.</li>
          <li>If the project asks you to confirm the email, open that link, then return and log in.</li>
          <li>Log in with the same email and password. The workspace opens. Log out from your profile, and you return to the lobby.</li>
          <li>If the password is forgotten, choose Forgot password, enter that email, and open the link that arrives. Then choose a new password of at least 6 characters.</li>
        </ol>
      </section>
      <section>
        <h2>Around the workspace</h2>
        <ul>
          <li><strong>Overview.</strong> Expected pension payments are listed. Open a row to see the recorded pounds and the same amount in the currency of the country you live in.</li>
          <li><strong>Rates.</strong> Compare currencies. A live rate is used when the rate service answers. If it does not, a saved rate is shown.</li>
          <li><strong>Transfers.</strong> A Nigerian account number shows the real banks whose code fits it. The account holder’s name is not shown, because banks get that from a licensed name enquiry, and this app is not connected to one. The fee and the received amount are a preview. PENNBRIDGE does not send the money.</li>
          <li><strong>Pension shares.</strong> Name a family member or another account, and the pounds that should be set aside when the pension arrives. What is left stays with you. The list is saved to your account. PENNBRIDGE does not send the money.</li>
          <li><strong>Profile.</strong> The initials button opens your name and email, and that is where you log out.</li>
          <li><strong>Local time.</strong> The clock shows Eastern Time, hour and minute, and says EST or EDT.</li>
          <li><strong>My pensions.</strong> Add a provider, balance, and monthly contribution. That list is what you typed in. It is not a connection to the provider. The sample payment dates stay marked as illustrative.</li>
          <li><strong>Retirement planner.</strong> An estimate from your balance, contribution, and a growth assumption. It is not a guaranteed return.</li>
          <li><strong>Settings.</strong> Switch between light and dark. Dark keeps the layout and shifts the blues toward green. You can also set the country you live in and change your password.</li>
        </ul>
      </section>
      <section>
        <h2>What this app is not</h2>
        <p>Figures are a guide. PENNBRIDGE does not hold money, exchange currency, or pay a pension into a bank. A licensed payments company would have to do that.</p>
      </section>
      <section className="docs-person">
        <h2>Who built it</h2>
        <p><strong>Chukwurah Onyekachi Success</strong> leads PENNBRIDGE. He is a student at the University of Lagos. He likes solving problems, he builds websites, and he wants to keep getting better at the work.</p>
        <p>He is open to website and product work. That is separate from this demo: PENNBRIDGE is not an offer to invest, and it does not move anyone’s pension.</p>
      </section>
    </article>
  );
}

function ForgotPassword({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState(email);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const start = () => {
    setAddress(email);
    setMessage("");
    setError("");
    setOpen(true);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setError("");
    setMessage("");
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(address.trim(), { redirectTo: window.location.origin });
    setBusy(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setMessage("If that email has an account, a reset link is on its way. Open it on this device, then choose a new password.");
  };
  return (
    <>
      <button type="button" className="forgot-link" onClick={start}>Forgot password?</button>
      {open && createPortal(
        <div className="modal-backdrop">
          <form className="auth-modal" onSubmit={submit}>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" /></button>
            <div className="eyebrow">Password</div>
            <div className="modal-title">Reset your password</div>
            <p>Enter the email on the account. A link will arrive there. It does not change the password until you open the link and choose a new one.</p>
            <label>Email<input type="email" value={address} onChange={(event) => setAddress(event.target.value)} autoComplete="email" required /></label>
            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-note">{message}</p>}
            <Button type="submit" className="full-button" disabled={busy}>{busy ? "Sending" : "Send reset link"}</Button>
          </form>
        </div>,
        document.body,
      )}
    </>
  );
}

function NewPasswordForm({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Use at least 6 characters for the password.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    clearPasswordRecovery();
    onDone();
  };
  return (
    <div className="modal-backdrop">
      <form className="auth-modal" onSubmit={submit}>
        <div className="eyebrow">Password</div>
        <div className="modal-title">Choose a new password</div>
        <p>This replaces the password on the account that opened the reset link.</p>
        <label>New password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={6} required /></label>
        <label>Confirm password<input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" minLength={6} required /></label>
        {error && <p className="auth-error">{error}</p>}
        <Button type="submit" className="full-button" disabled={busy}>{busy ? "Saving" : "Save new password"}</Button>
      </form>
    </div>
  );
}

const plans = [
  { name: "Free", price: "₦0", note: "Open to everyone today.", points: ["Basic pension dashboard", "Pension accounts you type in", "Currency converter", "Exchange rates", "Retirement estimate"] },
  { name: "Plus", price: "₦2,000 / month", note: "Illustrative price. Not charged yet.", points: ["More than one pension account", "Richer retirement projections", "Historical charts", "Currency alerts", "Downloadable reports"] },
  { name: "Premium", price: "₦5,000 / month", note: "Illustrative price. Not charged yet.", points: ["Everything in Plus", "Advanced pension reporting", "More currency comparisons", "Priority support"] },
];

function PlansPage({ onBack }: { onBack?: () => void }) {
  return (
    <article className={onBack ? "docs docs-standalone" : "docs"}>
      {onBack && <button className="back-link" onClick={onBack}><Icon name="arrow" size={14} /> Back</button>}
      <div className="eyebrow">Plans</div>
      <div className="display-title">Free to use. Paid plans are not open.</div>
      <p className="docs-lead">The prices below are examples for a later test. PENNBRIDGE does not take a payment, hold money, or sell a pension. A trusted adult and a qualified adviser need to review the business before anyone is charged.</p>
      <div className="plan-grid">
        {plans.map((plan) => (
          <article className="plan-card" key={plan.name}>
            <div className="eyebrow">{plan.name}</div>
            <div className="plan-price">{plan.price}</div>
            <p>{plan.note}</p>
            <ul>{plan.points.map((point) => <li key={point}>{point}</li>)}</ul>
          </article>
        ))}
      </div>
      <section>
        <h2>How this becomes a business</h2>
        <ol>
          <li>Talk with about 15 people who have a pension. Ask how they track it, and which parts they would pay for. Do not ask for account numbers.</li>
          <li>Invite a small group to use this workspace and watch what they actually open.</li>
          <li>Register a domain, such as pennbridge.com, with a trusted adult. The app already runs here. A domain is the public address.</li>
          <li>Only after that, and after a lawyer looks at pensions and data rules, switch on a real subscription.</li>
        </ol>
      </section>
    </article>
  );
}

function LegalPage({ kind, onBack }: { kind: "terms" | "privacy"; onBack?: () => void }) {
  const terms = kind === "terms";
  return (
    <article className={onBack ? "docs docs-standalone" : "docs"}>
      {onBack && <button className="back-link" onClick={onBack}><Icon name="arrow" size={14} /> Back</button>}
      <div className="eyebrow">{terms ? "Terms" : "Privacy"}</div>
      <div className="display-title">{terms ? "How to use PENNBRIDGE" : "What PENNBRIDGE stores"}</div>
      <p className="docs-lead">This is a plain starting note for the product, not a lawyer’s document. Have a qualified person and a trusted adult review it before the app is offered to the public or anyone pays.</p>
      {terms ? (
        <section>
          <h2>The service</h2>
          <ul>
            <li>PENNBRIDGE shows pension records you enter, currency maths, and retirement estimates.</li>
            <li>It does not hold money, pay a pension, or connect to a pension provider unless that is added later with permission.</li>
            <li>Estimates and rates are guides. A bank or pension scheme can show a different figure.</li>
            <li>You must use your own email and password. Do not share them.</li>
          </ul>
        </section>
      ) : (
        <section>
          <h2>Your account</h2>
          <ul>
            <li>Sign-up stores your name, email, and password with Supabase. The password is not kept in the app as plain text.</li>
            <li>Pension accounts, shares, and settings you save are tied to your login. Other users cannot read those rows.</li>
            <li>The app does not ask for a bank PIN, a one-time bank code, or a pension account password.</li>
            <li>Theme choice stays on this device. Country choice can be saved to your account.</li>
          </ul>
        </section>
      )}
    </article>
  );
}

function Lobby({ onSignUp, onDocs, onPlans }: { onSignUp: () => void; onDocs: () => void; onPlans: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    const { error: signError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signError) setError(signError.message);
  };
  return (
    <div className="lobby">
      <section className="lobby-hero">
        <Logo />
        <p className="lobby-lead">Connecting pensions. Empowering futures.</p>
        <div className="lobby-clock"><LocalClock /></div>
        <SeasonGreeting />
        <div className="lobby-actions">
          <Button onClick={() => document.getElementById("lobby-email")?.focus()}>Log in</Button>
          <Button variant="secondary" onClick={onSignUp}>Sign up</Button>
          <button className="lobby-doc" onClick={onDocs}>Check out documentation</button>
          <button className="lobby-doc" onClick={onPlans}>See plans</button>
          <button className="lobby-doc" onClick={() => go("/partner")}>Partner With PENNBRIDGE</button>
          <button className="lobby-doc" onClick={() => go("/company")}>Company</button>
          <button className="lobby-doc" onClick={() => go("/contact")}>Contact</button>
          <button className="lobby-doc" onClick={() => go("/install")}>Install the app</button>
        </div>
        <div className="about-hover">
          <button type="button" className="about-trigger">What&apos;s PENNBRIDGE about</button>
          <div className="about-pop">
            <strong>Learn about PENNBRIDGE</strong>
            <p>{ABOUT}</p>
          </div>
        </div>
      </section>
      <form className="lobby-card" onSubmit={signIn}>
        <div className="eyebrow">Log in</div>
        <div className="section-title">Open your workspace</div>
        <label>Email<input id="lobby-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
        <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
        <ForgotPassword email={email} />
        {error && <p className="auth-error">{error}</p>}
        <div className="account-actions">
          <Button type="submit" disabled={busy}>{busy ? "Signing in" : "Log in"}</Button>
          <Button variant="secondary" onClick={onSignUp}>Create an account</Button>
        </div>
      </form>
      <section className="lobby-points">
        <article><strong>Expected payments</strong><p>Keep the next pension date and the recorded amount in one place.</p></article>
        <article><strong>Where you live</strong><p>Compare that amount in the currency of your home country, using a live rate when one is available.</p></article>
        <article><strong>Nothing moves</strong><p>The numbers are a guide. PENNBRIDGE does not send the money.</p></article>
      </section>
    </div>
  );
}

function DemoNotice() {
  return <div className="demo-notice"><Icon name="shield" size={16} /><span><strong>Demo workspace.</strong> Figures and transactions shown are illustrative—no real money can be moved.</span></div>;
}

function easternMonthDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  return month * 100 + day;
}

function currentSeason(now = new Date()) {
  const stamp = easternMonthDay(now);
  if (stamp >= 1201 || stamp <= 102) return "festive";
  if (stamp <= 114) return "newyear";
  if (stamp <= 229) return "winter";
  if (stamp <= 531) return "spring";
  if (stamp <= 831) return "summer";
  return "autumn";
}

const seasonCopy = {
  festive: {
    until: "Until 2 January",
    title: "Season's greetings",
    text: "Pensions in reach. PENNBRIDGE keeps your pension records close, shows the next expected payment, and compares that amount in the currency where you live. It does not hold or send money.",
  },
  newyear: {
    until: "Until 14 January",
    title: "A clear start to the year",
    text: "PENNBRIDGE keeps your pension records in one place, shows the next expected payment, and compares that amount in the currency where you live. It does not hold or send money.",
  },
  winter: {
    until: "Through February",
    title: "A steady winter check",
    text: "PENNBRIDGE keeps the pension records you already know close, with the next expected payment and its value where you live. It does not hold or send money.",
  },
  spring: {
    until: "Through May",
    title: "A fresh look at your records",
    text: "PENNBRIDGE keeps each pension you add in one place, shows the next expected payment, and compares that amount in the currency where you live. It does not hold or send money.",
  },
  summer: {
    until: "Through August",
    title: "Pensions in reach this summer",
    text: "PENNBRIDGE keeps your pension records close while you are at home or away, and compares the amount in the currency where you live. It does not hold or send money.",
  },
  autumn: {
    until: "Through November",
    title: "Ready for the next payment",
    text: "PENNBRIDGE keeps the next expected payment, the amount in pounds, and what that amount is worth where you live. It does not hold or send money.",
  },
} as const;

function SeasonMark({ season }: { season: keyof typeof seasonCopy }) {
  if (season === "festive") {
    return (
      <svg className="season-mark" viewBox="0 0 88 108" aria-hidden="true">
        <polygon points="44,6 68,40 20,40" fill="#1f7a45" />
        <polygon points="44,24 76,64 12,64" fill="#176b3a" />
        <polygon points="44,46 82,92 6,92" fill="#0f5a30" />
        <rect x="38" y="90" width="12" height="14" rx="2" fill="#8a5a2b" />
        <circle cx="44" cy="18" r="3.2" fill="#f6d36b" />
        <circle cx="34" cy="48" r="3" fill="#e35d6a" />
        <circle cx="54" cy="56" r="3" fill="#f6d36b" />
        <circle cx="40" cy="74" r="3" fill="#f4f7fb" />
        <circle cx="58" cy="78" r="3" fill="#e35d6a" />
      </svg>
    );
  }
  if (season === "newyear") {
    return (
      <svg className="season-mark" viewBox="0 0 88 108" aria-hidden="true">
        <circle cx="44" cy="58" r="22" fill="#f6d36b" />
        <path className="season-line" d="M18 78h52" stroke="#0f3d2e" strokeWidth="4" strokeLinecap="round" />
        <path d="M44 22v12M28 30l6 8M60 30l-6 8" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (season === "winter") {
    return (
      <svg className="season-mark" viewBox="0 0 88 108" aria-hidden="true">
        <path className="season-flake" d="M44 18v72M20 36l48 36M68 36L20 72" stroke="#3d6f99" strokeWidth="5" strokeLinecap="round" />
        <circle className="season-flake-core" cx="44" cy="54" r="6" fill="#1d4e78" />
      </svg>
    );
  }
  if (season === "spring") {
    return (
      <svg className="season-mark" viewBox="0 0 88 108" aria-hidden="true">
        <path d="M44 86c0-22 2-34 2-48" stroke="#1f7a45" strokeWidth="4" strokeLinecap="round" />
        <circle cx="44" cy="34" r="10" fill="#f4b4c4" />
        <circle cx="32" cy="42" r="9" fill="#f7c6d2" />
        <circle cx="56" cy="42" r="9" fill="#f7c6d2" />
        <circle cx="44" cy="46" r="5" fill="#f6d36b" />
      </svg>
    );
  }
  if (season === "summer") {
    return (
      <svg className="season-mark" viewBox="0 0 88 108" aria-hidden="true">
        <circle cx="44" cy="54" r="18" fill="#f6d36b" />
        <path d="M44 22v10M44 76v10M12 54h10M66 54h10M22 32l7 7M59 69l7 7M66 32l-7 7M29 69l-7 7" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg className="season-mark" viewBox="0 0 88 108" aria-hidden="true">
      <path d="M44 88C26 72 24 46 44 20c20 26 18 52 0 68z" fill="#c2410c" />
      <path d="M44 28v52M44 46L32 58M44 58l12 12" stroke="#7c2d12" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function SeasonGreeting() {
  const season = currentSeason();
  const copy = seasonCopy[season];
  return (
    <section className={`season-card season-${season}`} aria-label={copy.title}>
      <SeasonMark season={season} />
      <div>
        <div className="eyebrow">{copy.until}</div>
        <strong>{copy.title}</strong>
        <p>{copy.text}</p>
      </div>
    </section>
  );
}

function PensionCheck({ event, place, rate, onClose }: { event: PensionEvent; place: Place; rate: number; onClose: () => void }) {
  const localAmount = event.gbp == null || place.currency === "GBP" ? null : formatMoney(event.gbp * rate, place.currency);
  return (
    <div className="modal-backdrop">
      <div className="pension-check">
        <button onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        <div className={`check-kicker ${event.kind}`}>{event.status}</div>
        <div className="modal-title">{event.title}</div>
        <p className="check-when">{event.when} · {event.provider}</p>
        <p>{event.summary}</p>
        <div className="check-money">
          <div><small>Recorded</small><strong>{event.gbp == null ? "Document" : formatMoney(event.gbp, "GBP")}</strong></div>
          <div><small>{place.currency === "GBP" ? "Already in pounds" : `Worth in ${place.country}`}</small><strong>{localAmount ?? "Same currency"}</strong></div>
        </div>
        <div className="check-rows">
          {event.rows.map(([label, value]) => <div key={label}><strong>{label}</strong><span>{value}</span></div>)}
        </div>
        <Button onClick={onClose} className="full-button">Back to the pension</Button>
      </div>
    </div>
  );
}

function Overview({ setPage, fx, place, setPlaceId, focus, clearFocus, homePlaces = places, signedInName }: { setPage: (page: string) => void; fx: FxRate; place: Place; setPlaceId: (id: PlaceId) => void; focus: string | null; clearFocus: () => void; homePlaces?: readonly Place[]; signedInName: string | null }) {
  const [hidden, setHidden] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [events, setEvents] = useState(pensionEvents);
  const [activityRows, setActivityRows] = useState(activity);
  useEffect(() => {
    readCatalog<{ id: string; day: string; month: string; when_label: string; title: string; kind: "payment" | "deadline"; gbp: number | null; provider: string; status: string; summary: string; detail_rows: [string, string][] }>("pension_events").then((rows) => {
      if (!rows) return;
      setEvents(rows.map((row) => ({ id: row.id, day: row.day, month: row.month, when: row.when_label, title: row.title, kind: row.kind, gbp: row.gbp == null ? null : Number(row.gbp), provider: row.provider, status: row.status, summary: row.summary, rows: row.detail_rows })) as typeof pensionEvents);
    });
    readCatalog<{ name: string; note: string; amount: string; icon: IconName; tone: string; status: string; event_id: string | null }>("activity_items").then((rows) => {
      if (!rows) return;
      setActivityRows(rows.map((row) => ({ name: row.name, note: row.note, amount: row.amount, icon: row.icon, tone: row.tone, status: row.status, eventId: row.event_id ?? "" })));
    });
  }, []);
  useEffect(() => {
    if (!focus) return;
    if (events.some((item) => item.id === focus)) setOpenId(focus);
    clearFocus();
  }, [focus, clearFocus, events]);
  const { accounts, ready } = usePensionAccounts();
  const rate = fx.rates[place.currency] ?? 1;
  const local = (gbp: number) => formatMoney(gbp * rate, place.currency);
  const openEvent = events.find((item) => item.id === openId) ?? null;
  const clock = useLocalClock();
  const firstName = (signedInName ?? "there").split("@")[0].split(" ")[0];
  const named = Boolean(signedInName && !signedInName.includes("@"));
  const hasProvider = accounts.some((account) => account.provider.trim().length > 0);
  const hasAmount = accounts.some((account) => account.balance > 0 || account.monthly_contribution > 0);
  const doneSteps = [true, named, hasProvider, hasAmount].filter(Boolean).length;
  const percent = ready ? Math.round((doneSteps / 4) * 100) : 25;
  const profileTitle = percent <= 25 ? "Your profile has just started." : percent < 75 ? "Your profile is underway." : percent < 100 ? "Your profile is almost complete." : "Your profile is ready.";
  const nextStep = !named ? "Add your name on the account" : !hasProvider ? "Add one pension provider" : !hasAmount ? "Add a balance or a monthly amount" : "The details you entered are saved";
  const ownMonthly = accounts.reduce((sum, account) => sum + toGbp(account.monthly_contribution, account.currency, fx.rates), 0);
  return (
    <>
      <DemoNotice />
      <SeasonGreeting />
      <section className="welcome-row">
        <div><div className="eyebrow">{clock.date} · {clock.city}</div><div className="display-title">Your overseas pensions, in one place.</div><div className="subtitle">{clock.hello}, {firstName}. {accounts.length ? `You added ${accounts.length} pension${accounts.length === 1 ? "" : "s"} on this account.` : "This account is new. The dates further down are samples, not your pensions."}</div></div>
        <Button onClick={() => setPage("pension")} icon="arrow">Manage my pensions</Button>
      </section>

      <div className="pension-focus-strip">
        <span><Icon name="globe" size={18} /></span>
        <div><strong>Built around life overseas</strong><small>Track pensions from the UK and other supported countries while managing your everyday finances at home.</small></div>
        <button onClick={() => setPage("pension")}>View pension profile <Icon name="arrow" size={15} /></button>
      </div>

      <section className="overview-grid">
        <div className="balance-panel">
          <div className="balance-top">
            <div><div className="field-label">Monthly amount you entered <span className="verified"><Icon name="shield" size={12} /> Your account</span></div><div className="balance-value">{hidden ? "£ •••••" : ownMonthly > 0 ? formatMoney(ownMonthly, "GBP") : "Not entered"}</div>{!hidden && ownMonthly > 0 && place.currency !== "GBP" && <div className="local-value">{local(ownMonthly)} <span>in {place.country}</span></div>}<div className="rate-note">1 GBP = {formatMoney(rate, place.currency, 2)} · {rateStatus(fx.live, fx.updated, fx.checkedAt, place.id, place.country)}</div><div className="balance-links"><button className="hide-balance" onClick={() => setHidden(!hidden)}>{hidden ? "Show amount" : "Hide amount"}</button><button className="hide-balance" onClick={() => setPage("rates")}>Compare currencies</button></div></div>
            <div className="currency-pill">Where you live <PlaceSelect value={place.id} onChange={setPlaceId} label="Country you live in" options={homePlaces} /></div>
          </div>
            <div className="balance-chart recorded-chart" aria-label="Amounts you entered">
            <p>{accounts.length ? "These figures are the balances and monthly amounts you typed in. They are not a payment history from a provider." : "Save a pension to replace the sample dates with the amounts you enter."}</p>
          </div>
          <div className="balance-stats">
            <div><span className="stat-icon income"><Icon name="pension" size={16} /></span><span><small>Pensions you added</small><strong>{accounts.length ? String(accounts.length) : "None yet"}</strong></span></div>
            <button className="stat-hit" onClick={() => setPage("pension")}><span className="stat-icon expense"><Icon name="calendar" size={16} /></span><span><small>Your records</small><strong>{hasProvider ? "Provider saved" : "Add a provider"}</strong></span><Icon name="chevron" size={14} /></button>
            <button className="stat-hit" onClick={() => setPage("pension")}><span className="stat-icon saved"><Icon name="card" size={16} /></span><span><small>Amount</small><strong>{hasAmount ? "Entered" : "Not entered"}</strong></span><Icon name="chevron" size={14} /></button>
          </div>
        </div>

        <div className="insight-panel">
          <div className="panel-heading"><div><span className="penny-badge"><Icon name="spark" size={15} /></span>Penny’s insight</div><span>Just now</span></div>
          <div className="insight-hero"><div className="insight-orb"><Icon name="spark" size={26} /></div><div className="insight-title">{profileTitle}</div><div className="insight-copy">A new account is not filled in for you. Four steps finish it: open the account, add your name, add one pension provider, and add an amount you already know.</div></div>
          <div className="progress-block"><div><span>Pension profile</span><strong>{percent}% complete</strong></div><div className="progress"><span style={{ width: `${percent}%` }} /></div><small>{nextStep}</small></div>
          <button className="insight-action" onClick={() => setPage("pension")}>Complete my pension profile <Icon name="arrow" size={16} /></button>
        </div>
      </section>

      <section className="quick-section">
        <div className="section-title">Quick actions</div>
        <div className="quick-grid">{quickActions.map((action) => <button key={action.label} className="quick-action" onClick={() => setPage(action.page)}><span className={`quick-icon ${action.tone}`}><Icon name={action.icon} size={20} /></span><span>{action.label}</span><Icon name="chevron" size={16} /></button>)}</div>
      </section>

      <section className="lower-grid">
        {ready && accounts.length > 0 ? (
          <>
            <div className="activity-panel">
              <div className="section-header"><div><div className="section-title">Your pensions</div><div className="section-subtitle">Saved on this account. Sample dates are hidden.</div></div><button onClick={() => setPage("pension")}>View pensions <Icon name="arrow" size={15} /></button></div>
              <div className="activity-list">{accounts.map((account) => <button className="activity-row" key={account.id} onClick={() => setPage("pension")}><span className="activity-icon mint"><Icon name="pension" size={19} /></span><span className="activity-name"><strong>{account.provider.trim() || "Pension"}</strong><small>{account.country} · {account.currency}</small></span><span className="activity-status">Saved</span><strong>{hidden ? "••••" : formatMoney(account.balance, account.currency)}</strong></button>)}</div>
            </div>
            <div className="upcoming-panel">
              <div className="section-header"><div><div className="section-title">Monthly amounts</div><div className="section-subtitle">What you entered. No payment date is stored.</div></div></div>
              {accounts.map((account) => <button className="upcoming-date payment" key={account.id} onClick={() => setPage("pension")}><span><Icon name="calendar" size={16} /></span><div><strong>{account.provider.trim() || "Pension"}</strong><small>Monthly amount you entered</small></div><b>{hidden ? "••••" : formatMoney(account.monthly_contribution, account.currency)}</b></button>)}
            </div>
          </>
        ) : (
          <>
            <div className="activity-panel">
              <div className="section-header"><div><div className="section-title">Sample pension activity</div><div className="section-subtitle">{ready ? "Examples only. They hide after you save your own pension." : "Checking your records."}</div></div><button onClick={() => setPage("pension")}>View pensions <Icon name="arrow" size={15} /></button></div>
              {ready && <div className="activity-list">{activityRows.map((item) => <button className="activity-row" key={item.name} disabled={!item.eventId} onClick={() => item.eventId && setOpenId(item.eventId)}><span className={`activity-icon ${item.tone}`}><Icon name={item.icon} size={19} /></span><span className="activity-name"><strong>{item.name}</strong><small>{item.note}</small></span><span className="activity-status">{item.status}</span><strong className={item.amount.startsWith("+") ? "positive" : ""}>{item.amount}</strong></button>)}</div>}
            </div>
            <div className="upcoming-panel">
              <div className="section-header"><div><div className="section-title">Sample calendar</div><div className="section-subtitle">{ready ? "Example dates, not your deadlines" : "Checking your records."}</div></div></div>
              {ready && events.map((event) => <button className={`upcoming-date ${event.kind}`} key={event.id} onClick={() => setOpenId(event.id)}><span><strong>{event.day}</strong><small>{event.month}</small></span><div><strong>{event.title}</strong><small>{event.kind === "payment" ? "Expected payment · open" : "Deadline · open"}</small></div><b>{event.gbp == null ? "Action" : hidden ? "£ •••" : formatMoney(event.gbp, "GBP")}{event.gbp != null && !hidden && place.currency !== "GBP" && <small>{local(event.gbp)}</small>}</b></button>)}
            </div>
          </>
        )}
      </section>
      {openEvent && <PensionCheck event={openEvent} place={place} rate={rate} onClose={() => setOpenId(null)} />}
    </>
  );
}

function currencyMark(code: string) {
  if (code === "GBP") return "£";
  if (code === "NGN") return "₦";
  if (code === "EUR") return "€";
  if (code === "USD") return "$";
  if (code === "JPY") return "¥";
  if (code === "INR") return "₹";
  return code;
}

function TransferPage({ fx, place }: { fx: FxRate; place: Place }) {
  const [mode, setMode] = useState<"pension" | "local">("pension");
  const [gbpAmount, setGbpAmount] = useState("400");
  const [localAmount, setLocalAmount] = useState("100000");
  const [receiveId, setReceiveId] = useState<string>(destinations.some((item) => item.id === place.id) ? place.id : "NG");
  const [banks, setBanks] = useState(nigerianBanks);
  const [destinationOptions, setDestinationOptions] = useState<{ id: string; country: string; currency: string; continent: string }[]>([...destinations]);
  useEffect(() => {
    readCatalog<{ code: string; name: string }>("nigerian_banks").then((rows) => { if (rows) setBanks(rows); });
    readCatalog<{ id: string; country: string; currency: string; continent: string }>("transfer_destinations").then((rows) => { if (rows) setDestinationOptions(rows); });
  }, []);
  const [accountNumber, setAccountNumber] = useState("");
  const [bankCode, setBankCode] = useState<string | null>(null);
  const [bankOpen, setBankOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [checks, setChecks] = useState<{ id: string; bank_name: string; account_number: string; created_at: string }[]>([]);
  const loadChecks = () => {
    supabase.from("transfer_checks").select("id, bank_name, account_number, created_at").order("created_at", { ascending: false }).limit(8).then(({ data }) => {
      setChecks((data ?? []).map((row) => ({ id: String(row.id), bank_name: String(row.bank_name), account_number: String(row.account_number), created_at: String(row.created_at) })));
    });
  };
  useEffect(() => { loadChecks(); }, []);
  const destination = destinationOptions.find((item) => item.id === receiveId) ?? destinationOptions[0];
  const sendCurrency = mode === "pension" ? "GBP" : place.currency;
  const receiveCurrency = destination.currency;
  const rate = fx.rates[receiveCurrency] ?? fallbackRates[receiveCurrency] ?? 1;
  const amount = Number((sendCurrency === "GBP" ? gbpAmount : localAmount) || 0);
  const nigeria = receiveId === "NG";
  const ready = nigeria && accountNumber.length === 10;
  const matches = ready ? banks.filter((bank) => nubanFits(bank.code, accountNumber)) : [];
  const selected = banks.find((bank) => bank.code === bankCode) ?? null;
  const selectedFits = Boolean(selected && ready && nubanFits(selected.code, accountNumber));
  const quote = useMemo(() => {
    const sameCurrency = sendCurrency === receiveCurrency;
    const fee = sameCurrency ? (sendCurrency === "NGN" ? 1500 : Math.max(1, amount * 0.01)) : Math.max(1, amount * 0.01);
    const net = Math.max(0, amount - fee);
    const received = sameCurrency ? net : net * rate;
    return { fee, received, sameCurrency };
  }, [amount, rate, receiveCurrency, sendCurrency]);
  const sendLabel = formatMoney(amount, sendCurrency);
  const receiveLabel = formatMoney(quote.received, receiveCurrency);
  const feeLabel = formatMoney(quote.fee, sendCurrency);
  const setAmount = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (sendCurrency === "GBP") setGbpAmount(digits);
    else setLocalAmount(digits);
  };
  const changeCountry = (id: string) => {
    setReceiveId(id);
    setAccountNumber("");
    setBankCode(null);
  };
  return (
    <>
      <DemoNotice />
      <div className="page-intro"><div><div className="eyebrow">Global transfers</div><div className="display-title">See what arrives at home.</div><div className="subtitle">For a Nigerian account, the number shows the real banks it can belong to. The account holder’s name needs a licensed name enquiry, and that is not connected.</div></div><div className="security-note"><Icon name="shield" size={17} /> Nigerian account check</div></div>
      <div className="transfer-layout">
        <form className="transfer-form" onSubmit={(event) => { event.preventDefault(); if (!selectedFits || !selected) return; setSent(true); supabase.auth.getSession().then(({ data }) => { const userId = data.session?.user.id; if (!userId) return; supabase.from("transfer_checks").insert({ user_id: userId, account_number: accountNumber, bank_code: selected.code, bank_name: selected.name }).then(() => loadChecks()); }); }}>
          <div className="corridor-toggle" role="tablist" aria-label="Transfer type">
            <button type="button" role="tab" aria-selected={mode === "pension"} className={mode === "pension" ? "active" : ""} onClick={() => setMode("pension")}>From UK pension</button>
            <button type="button" role="tab" aria-selected={mode === "local"} className={mode === "local" ? "active" : ""} onClick={() => setMode("local")}>Within {place.country}</button>
          </div>
          <div className="step-heading"><span>1</span><div><strong>Where it would arrive</strong><small>{mode === "pension" ? `Pounds to ${destination.currency}` : `${place.currency} to ${destination.currency}`}</small></div></div>
          <div className="form-row">
            <label className="pay-field">Sending from<div className="select-field"><span className="flag">{mode === "pension" ? "GB" : place.id}</span><span><small>Country</small><strong>{mode === "pension" ? "United Kingdom" : place.country}</strong></span></div></label>
            <label className="pay-field">Receiving in<CountryField value={receiveId} onChange={changeCountry} options={destinationOptions} /></label>
          </div>
          <label className="amount-label pay-field">You send<div className="amount-input"><span>{currencyMark(sendCurrency)}</span><input value={sendCurrency === "GBP" ? gbpAmount : localAmount} onChange={(event) => setAmount(event.target.value)} inputMode="numeric" aria-label="Amount to send" /><b>{sendCurrency}</b></div></label>
          <div className="step-heading"><span>2</span><div><strong>Confirm the account</strong><small>{nigeria ? "10 digits, then the banks that fit" : "Nigerian numbers only"}</small></div></div>
          {nigeria ? (
            <>
              <label className="pay-field">Account number
                <div className="amount-input account-input">
                  <input value={accountNumber} onChange={(event) => { setAccountNumber(event.target.value.replace(/\D/g, "").slice(0, 10)); setBankCode(null); }} inputMode="numeric" maxLength={10} placeholder="10 digits" aria-label="Account number" />
                  <b>{accountNumber.length}/10</b>
                </div>
              </label>
              {ready && matches.length > 0 && (
                <div className="bank-block">
                  <div className="bank-kicker">{matches.length} {matches.length === 1 ? "bank fits" : "banks fit"} this number</div>
                  <div className="bank-list" role="listbox" aria-label="Banks that fit this account number">
                    {matches.map((bank) => (
                      <button type="button" key={bank.code} role="option" aria-selected={bank.code === bankCode} className={`bank-row match ${bank.code === bankCode ? "selected" : ""}`} onClick={() => setBankCode(bank.code)}>
                        <span className="recipient-avatar">{initials(bank.name)}</span>
                        <span><strong>{bank.name}</strong><small>Bank code {bank.code}</small></span>
                        {bank.code === bankCode && <Icon name="check" size={16} />}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="pay-more" onClick={() => setBankOpen(true)}>Search these banks</button>
                </div>
              )}
              {ready && matches.length === 0 && <div className="name-miss" role="status"><strong>No bank fits this number</strong><p>None of the Nigerian banks in this list can hold {accountNumber}. Check the digits.</p></div>}
              {selectedFits && selected && (
                <div className="name-card" role="status">
                  <small>Bank</small>
                  <strong>{selected.name}</strong>
                  <span>Account {accountNumber} · code {selected.code}</span>
                  <p>This number fits {selected.name}. The account holder’s name is not shown. Banks get that name from a licensed name enquiry, and this app is not connected to one.</p>
                </div>
              )}
              {!ready && <p className="pay-hint">Enter all 10 digits. The banks that can hold that number appear here.</p>}
            </>
          ) : <p className="pay-hint">This check uses Nigerian account numbers. Choose Nigeria to see the banks that fit a number.</p>}
          <Button type="submit" icon="arrow" className="full-button" disabled={!selectedFits}>Review transfer</Button>
        </form>
        <aside className="quote-panel">
          <div className="quote-label">{fx.live ? "LIVE RATE" : "SAVED RATE"}</div><div className="quote-title">What they receive</div>
          <div className="quote-route"><div><span className="flag large">{mode === "pension" ? "GB" : place.id}</span><small>You send</small><strong>{sendLabel}</strong></div><Icon name="arrow" /><div><span className="flag large">{destination.id}</span><small>{selectedFits && selected ? selected.name : "Recipient"}</small><strong>{receiveLabel}</strong></div></div>
          <div className="quote-details"><div><span>Preview fee</span><strong>{feeLabel}</strong></div><div><span>Exchange rate</span><strong>{quote.sameCurrency ? "Same currency" : `1 ${sendCurrency} = ${formatMoney(sendCurrency === "GBP" ? rate : crossRate(fx.rates, sendCurrency, receiveCurrency), receiveCurrency, 2)}`}</strong></div><div><span>Rate source</span><strong>{fx.live ? "Live feed" : "Saved rate"}</strong></div><div><span>Account</span><strong>{selectedFits && selected ? selected.name : "Not confirmed"}</strong></div></div>
          <div className="quote-total"><span>Recipient would get</span><strong>{receiveLabel}</strong></div>
          <p>The rate comes from the live feed when it answers. The fee is a preview figure for this demo, not a bank charge. PenniBridge does not exchange currency or pay a bank. No money moves.</p>
        </aside>
      </div>
      <section className="share-board check-history">
        <div className="section-title">Saved checks</div>
        <p className="section-subtitle">These are account checks you saved. They are not payments, and they have no completed or pending transfer.</p>
        {checks.length === 0 ? <p className="share-empty">No check saved yet.</p> : checks.map((check) => <div className="check-row" key={check.id}><div><strong>{check.bank_name}</strong><small>Account ending {check.account_number.slice(-4)} · {easternStamp(check.created_at)}</small></div><span>Preview only</span></div>)}
      </section>
      {bankOpen && <BankSheet banks={matches} selectedCode={bankCode} onClose={() => setBankOpen(false)} onPick={(code) => { setBankCode(code); setBankOpen(false); }} />}
      {sent && selectedFits && selected && <div className="modal-backdrop"><div className="success-modal"><button onClick={() => setSent(false)} aria-label="Close"><Icon name="close" /></button><div className="success-mark"><Icon name="check" size={28} /></div><div className="modal-title">{selected.name}</div><p>No money has moved. {accountNumber} fits {selected.name}. This preview would show {receiveLabel} after a preview fee of {feeLabel}. The account holder’s name is not included, because that needs a licensed name enquiry. A licensed payments company would send any real money.</p><div className="reference">Demo reference <strong>PB-DEMO-2048</strong></div><Button onClick={() => { const body = `PENNBRIDGE preview receipt\nNo money moved.\nBank: ${selected.name}\nAccount ending: ${accountNumber.slice(-4)}\nYou send: ${sendLabel}\nPreview fee: ${feeLabel}\nRecipient would get: ${receiveLabel}\nRate: ${fx.live ? "Live feed" : "Saved rate"}\n`; const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([body], { type: "text/plain" })); link.download = "pennbridge-preview-receipt.txt"; link.click(); URL.revokeObjectURL(link.href); }} className="full-button">Download preview receipt</Button><Button variant="secondary" onClick={() => setSent(false)} className="full-button">Return to transfer</Button></div></div>}
    </>
  );
}

function RatesPage({ fx, place }: { fx: FxRate; place: Place }) {
  const homeCode = place.currency as CurrencyCode;
  const otherCode: CurrencyCode = homeCode === "GBP" ? "EUR" : "GBP";
  const accounts = [
    { label: `My ${place.country} account`, code: homeCode },
    { label: otherCode === "EUR" ? "My Europe account" : "My UK account", code: otherCode },
  ];
  const [amount, setAmount] = useState(String(INCOMING_EUR));
  const [from, setFrom] = useState<CurrencyCode>("EUR");
  const [to, setTo] = useState<CurrencyCode>(homeCode);
  const [preview, setPreview] = useState<{ fromCode: CurrencyCode; toCode: CurrencyCode; fromAmount: number; account: string } | null>(null);
  const value = Number(amount || 0);
  const unit = crossRate(fx.rates, from, to);
  const converted = value * unit;
  const compared = currencies.filter((item) => item.code !== from);
  const ordered = [...compared.filter((item) => item.code === homeCode), ...compared.filter((item) => item.code !== homeCode)];
  const useIncoming = () => {
    setFrom("EUR");
    setTo(homeCode);
    setAmount(String(INCOMING_EUR));
  };
  const openBank = (fromCode: CurrencyCode, toCode: CurrencyCode, fromAmount: number, account: string) => {
    setFrom(fromCode);
    setTo(toCode);
    setAmount(String(fromAmount));
    setPreview({ fromCode, toCode, fromAmount, account });
  };
  const previewAmount = preview ? preview.fromAmount * crossRate(fx.rates, preview.fromCode, preview.toCode) : 0;
  return (
    <>
      <DemoNotice />
      <div className="page-intro">
        <div>
          <div className="eyebrow">Currency rates</div>
          <div className="display-title">Check a rate before you decide.</div>
          <div className="subtitle">Compare the currencies in this workspace, then see what an amount is worth where you live. Your pensions stay in pounds. This page only does the maths.</div>
        </div>
      </div>
      <section className="incoming-card">
        <span className="activity-icon soft-blue"><Icon name="send" size={18} /></span>
        <div>
          <strong>Family in Europe sent €{INCOMING_EUR}</strong>
          <p>It is waiting in euros. Convert it into the currency used in {place.country}, then see what would be ready for your own bank.</p>
        </div>
        <div className="incoming-actions">
          <button type="button" onClick={useIncoming}>Convert these euros</button>
          <button type="button" onClick={() => openBank("EUR", homeCode, INCOMING_EUR, accounts[0].label)}>Ready for my bank</button>
        </div>
      </section>
      <section className="live-board">
        <div className="section-header">
          <div>
            <div className="section-title">Live rates</div>
            <div className="section-subtitle">{fx.live ? `1 pound against each currency · ${rateStatus(true, fx.updated, fx.checkedAt, place.id, place.country)}` : "Saved rates are showing until the live feed answers. A new check runs every minute."}</div>
          </div>
          <button type="button" onClick={fx.refresh} disabled={fx.loading}>{fx.loading ? "Updating" : "Refresh"}</button>
        </div>
        <div className="live-grid">
          {currencies.filter((item) => item.code !== "GBP").map((item) => {
            const perPound = fx.rates[item.code] ?? 1;
            return (
              <button type="button" key={item.code} className={item.code === place.currency ? "home" : ""} onClick={() => { setFrom("GBP"); setTo(item.code); }}>
                <span className={fx.live ? "live-dot" : "live-dot saved"} />
                <span><strong>{item.code}</strong><small>{item.country}</small></span>
                <b>1 GBP = {formatMoney(perPound, item.code, perPound >= 20 ? 2 : 4)}</b>
              </button>
            );
          })}
        </div>
      </section>
      <div className="rates-layout">
        <form className="transfer-form" onSubmit={(event) => event.preventDefault()}>
          <div className="step-heading"><span>1</span><div><strong>Convert an amount</strong><small>{rateStatus(fx.live, fx.updated, fx.checkedAt, place.id, place.country)}</small></div></div>
          <label className="amount-label">Amount<div className="amount-input"><input value={amount} onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"))} inputMode="decimal" aria-label="Amount to convert" /></div></label>
          <div className="form-row rate-picks">
            <label>From<select value={from} onChange={(event) => setFrom(event.target.value as CurrencyCode)} aria-label="Currency to convert from">{currencies.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.country}</option>)}</select></label>
            <button type="button" className="swap-rate" onClick={() => { setFrom(to); setTo(from); }} aria-label="Swap currencies"><Icon name="transfer" size={16} /></button>
            <label>To<select value={to} onChange={(event) => setTo(event.target.value as CurrencyCode)} aria-label="Currency to convert to">{currencies.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.country}</option>)}</select></label>
          </div>
          <div className="rate-result">
            <small>You would have</small>
            <strong>{formatMoney(converted, to)}</strong>
            <span>1 {from} = {formatMoney(unit, to, unit >= 20 ? 2 : 4)} · {rateStatus(fx.live, fx.updated, fx.checkedAt, place.id, place.country)}</span>
          </div>
          <div className="bank-choices">
            {accounts.map((account) => {
              const accountAmount = value * crossRate(fx.rates, from, account.code);
              return (
                <button type="button" key={account.code} onClick={() => openBank(from, account.code, value, account.label)}>
                  <span>{account.label}</span>
                  <strong>{formatMoney(accountAmount, account.code)}</strong>
                </button>
              );
            })}
          </div>
          <p className="rate-footnote">This is an indicative mid-market rate, not a rate offered by a bank or a money-transfer company. PenniBridge does not hold the money, exchange it, or pay the bank.</p>
        </form>
        <aside className="activity-panel">
          <div className="section-title">Compare {from}</div>
          <div className="section-subtitle">The same {formatMoney(value || 0, from)} against every other currency. {place.country} is marked.</div>
          <div className="compare-list">
            {ordered.map((item) => {
              const rowUnit = crossRate(fx.rates, from, item.code);
              const home = item.code === place.currency;
              return (
                <button type="button" key={item.code} className={home ? "home" : ""} onClick={() => setTo(item.code)}>
                  <span><strong>{item.code}</strong><small>{item.name}</small></span>
                  <span><b>{formatMoney((value || 0) * rowUnit, item.code)}</b><small>1 {from} = {formatMoney(rowUnit, item.code, rowUnit >= 20 ? 2 : 4)}</small></span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
      {preview && <div className="modal-backdrop"><div className="success-modal"><button onClick={() => setPreview(null)} aria-label="Close"><Icon name="close" /></button><div className="success-mark"><Icon name="check" size={28} /></div><div className="modal-title">{formatMoney(previewAmount, preview.toCode)}</div><p>{formatMoney(preview.fromAmount, preview.fromCode)} becomes {formatMoney(previewAmount, preview.toCode)} for {preview.account}. A licensed payments company would pay a bank. PenniBridge only shows the figure, and no money has moved.</p><Button onClick={() => setPreview(null)} className="full-button">Back to rates</Button></div></div>}
    </>
  );
}

function FinancePage({ type }: { type: string }) {
  const isBills = type === "bills";
  const [records, setRecords] = useState<{ id: string; kind: string; label: string; value: string; note: string | null; progress: number | null; due_on: string | null }[] | null>(null);
  useEffect(() => {
    readCatalog<{ id: string; kind: string; label: string; value: string; note: string | null; progress: number | null; due_on: string | null }>("finance_records").then((rows) => { if (rows) setRecords(rows); });
  }, []);
  const ofKind = (kind: string) => records?.filter((row) => row.kind === kind) ?? [];
  const metrics = ofKind(isBills ? "bill-metric" : "finance-metric");
  const bills = ofKind("bill");
  const goals = ofKind(isBills ? "bill-goal" : "finance-goal");
  return (
    <>
      <DemoNotice />
      <div className="page-intro"><div><div className="eyebrow">{isBills ? "Stay ahead" : "Everyday finance"}</div><div className="display-title">{isBills ? "Bills, without the surprises." : "Know where your money goes."}</div><div className="subtitle">These figures are sample illustrations. Adding a live bill or bank transaction is not connected.</div></div></div>
      <div className="metric-grid">
        {(metrics.length ? metrics.map((row) => [row.label, row.value, row.note ?? ""]) : (isBills ? [["Monthly subscriptions", "₦24,800", "6 active"], ["Next payment", "₦7,000", "Netflix • 23 Jun"], ["Annual estimate", "₦297,600", "Across all services"]] : [["Income this month", "₦520,000", "+8% from May"], ["Total spending", "₦241,350", "60% of budget"], ["Savings progress", "₦278,650", "56% of goal"]])).map(([label, value, note], index) => <div className="metric-card" key={label}><span className={`metric-icon m${index}`}><Icon name={index === 0 ? "chart" : index === 1 ? "calendar" : "target"} /></span><small>{label}</small><strong>{value}</strong><p>{note}</p></div>)}
      </div>
      <div className="finance-grid">
        <div className="spending-panel">
          <div className="section-header"><div><div className="section-title">{isBills ? "Upcoming renewals" : "Spending by category"}</div><div className="section-subtitle">{isBills ? "Sample renewals. Live bill tracking is not connected." : "Sample figures. Live bank transactions are not connected."}</div></div></div>
          {isBills ? (bills.length ? bills.map((row) => <div className="bill-row" key={row.id}><span className="activity-icon soft-blue"><Icon name="card" /></span><span><strong>{row.label}</strong><small>{row.note}</small></span><span>{row.due_on}</span><b>{row.value}</b></div>) : ["Netflix|Entertainment|23 Jun|₦7,000", "Google One|Cloud storage|28 Jun|₦2,900", "Fibre internet|Utilities|02 Jul|₦18,500", "Canva|Work tools|09 Jul|₦9,800"].map((row) => { const [a,b,c,d] = row.split("|"); return <div className="bill-row" key={a}><span className="activity-icon soft-blue"><Icon name="card" /></span><span><strong>{a}</strong><small>{b}</small></span><span>{c}</span><b>{d}</b></div>; })) : <><div className="donut-area"><div className="donut"><div><strong>₦241k</strong><small>Total spent</small></div></div><div className="legend">{(ofKind("spend").length ? ofKind("spend") : [{ id: "s1", label: "Housing", value: "₦82,000" }, { id: "s2", label: "Food", value: "₦58,350" }, { id: "s3", label: "Family support", value: "₦45,000" }, { id: "s4", label: "Other", value: "₦56,000" }]).map((row, index) => <span key={row.id}><i className={`l${index + 1}`} />{row.label} <b>{row.value}</b></span>)}</div></div><div className="budget-callout"><Icon name="spark" /><span><strong>These spending figures are samples.</strong><small>They are not read from a bank account.</small></span></div></>}
        </div>
        <div className="goal-panel"><div className="section-title">{isBills ? "Subscription health" : "Savings goals"}</div><div className="section-subtitle">{isBills ? "A quick monthly check-in" : "Keep making steady progress."}</div>{(goals.length ? goals.map((row) => [row.label, row.value, String(row.progress ?? 0)]) : (isBills ? [["Active services", "6", "74"], ["Used regularly", "4", "66"], ["Review suggested", "2", "34"]] : [["Emergency fund", "₦278k / ₦500k", "56"], ["December travel", "₦120k / ₦400k", "30"], ["New laptop", "₦95k / ₦350k", "27"]])).map(([label,value,width]) => <div className="goal-row" key={label}><div><span>{label}</span><strong>{value}</strong></div><div className="progress"><span style={{ width: `${width}%` }} /></div></div>)}<p className="share-empty">{isBills ? "Subscription tracking is not connected." : "Savings goals are not connected."}</p></div>
      </div>
    </>
  );
}

function GuidePage({ guide, onOpen, onBack, library = guides }: { guide: Guide; onOpen: (id: string) => void; onBack: () => void; library?: Guide[] }) {
  const related = library.filter((item) => item.page === guide.page && item.id !== guide.id);
  const backLabel = guide.page === "pension" ? "My pensions" : "FamilyBridge";
  return (
    <>
      <DemoNotice />
      <button className="back-link" onClick={onBack}><Icon name="arrow" size={15} />Back to {backLabel}</button>
      <article className="guide">
        <header className="guide-hero">
          <div className="feature-icon"><Icon name={guide.icon} size={26} /></div>
          <div className="eyebrow">{guide.kicker}</div>
          <h1 className="display-title">{guide.title}</h1>
          <p>{guide.lead}</p>
        </header>
        <div className="guide-points">
          {guide.points.map((point, index) => (
            <section key={point.title}>
              <span>{index + 1}</span>
              <strong>{point.title}</strong>
              <p>{point.copy}</p>
            </section>
          ))}
        </div>
        <p className="disclosure"><Icon name="shield" size={16} />{guide.note}</p>
        <div className="guide-related">
          <div className="section-title">More in this guide</div>
          <div className="guide-related-grid">
            {related.map((item) => (
              <button key={item.id} onClick={() => onOpen(item.id)}>
                <span><Icon name={item.icon} size={18} /></span>
                <strong>{item.title}</strong>
                <small>{item.summary}</small>
                <em>Learn more <Icon name="arrow" size={14} /></em>
              </button>
            ))}
          </div>
        </div>
      </article>
    </>
  );
}

type ShareKind = "family" | "account";
type PensionShare = { id: string; person_name: string; kind: ShareKind; amount_gbp: number; purpose: string };

const shareColors = ["#14b8a6", "#3b82f6", "#d4a017", "#8b5cf6", "#0ea5e9"];

function SharesPage({ fx, place }: { fx: FxRate; place: Place }) {
  const [shares, setShares] = useState<PensionShare[]>([]);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<ShareKind>("family");
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rate = fx.rates[place.currency] ?? 1;
  const local = (gbp: number) => formatMoney(gbp * rate, place.currency);
  useEffect(() => {
    supabase.from("pension_shares").select("id, person_name, kind, amount_gbp, purpose").order("created_at").then(({ data }) => {
      if (!data) return;
      setShares(data.map((row) => ({ id: String(row.id), person_name: String(row.person_name), kind: row.kind === "account" ? "account" : "family", amount_gbp: Number(row.amount_gbp), purpose: String(row.purpose ?? "") })));
    });
  }, []);
  const assigned = shares.reduce((sum, share) => sum + share.amount_gbp, 0);
  const left = Math.max(0, MONTHLY_GBP - assigned);
  const over = assigned > MONTHLY_GBP;
  const addShare = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const person = name.trim();
    const pounds = Math.round(Number(amount) * 100) / 100;
    if (!person) { setError("Enter the person’s name."); return; }
    if (!Number.isFinite(pounds) || pounds <= 0) { setError("Enter an amount in pounds."); return; }
    if (assigned + pounds > MONTHLY_GBP + 0.001) { setError(`${formatMoney(left, "GBP")} is still unassigned. Use that amount or less.`); return; }
    setBusy(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) { setBusy(false); setError("Log in again, then add the person."); return; }
    const { data, error: saveError } = await supabase.from("pension_shares").insert({ user_id: userId, person_name: person, kind, amount_gbp: pounds, purpose: purpose.trim() }).select("id, person_name, kind, amount_gbp, purpose").single();
    setBusy(false);
    if (saveError || !data) { setError(saveError?.message || "That share could not be saved."); return; }
    setShares((current) => [...current, { id: String(data.id), person_name: String(data.person_name), kind: data.kind === "account" ? "account" : "family", amount_gbp: Number(data.amount_gbp), purpose: String(data.purpose ?? "") }]);
    setName("");
    setAmount("");
    setPurpose("");
  };
  const removeShare = async (id: string) => {
    const previous = shares;
    setShares((current) => current.filter((share) => share.id !== id));
    const { error: deleteError } = await supabase.from("pension_shares").delete().eq("id", id);
    if (deleteError) setShares(previous);
  };
  return (
    <>
      <DemoNotice />
      <section className="page-intro">
        <div>
          <div className="eyebrow">When the pension arrives</div>
          <div className="display-title">Set aside a fixed amount for each person.</div>
          <p className="subtitle">Add a family member or another account, and the pounds that should be ready for them as soon as the pension comes in. What is left stays with you. This is your plan. PENNBRIDGE does not send the money.</p>
        </div>
      </section>
      <div className="share-layout">
        <div className="share-board">
          <div className="share-summary">
            <div><span>Expected pension</span><strong>{formatMoney(MONTHLY_GBP, "GBP")}</strong></div>
            <div><span>Set aside</span><strong>{formatMoney(assigned, "GBP")}</strong></div>
            <div><span>Left for you</span><strong>{formatMoney(left, "GBP")}</strong>{place.currency !== "GBP" && <small>{local(left)} in {place.country}</small>}</div>
          </div>
          <div className="share-bar" aria-hidden="true">
            {shares.map((share, index) => <span key={share.id} style={{ width: `${Math.min(100, (share.amount_gbp / MONTHLY_GBP) * 100)}%`, background: shareColors[index % shareColors.length] }} />)}
          </div>
          {over && <p className="share-warn">The amounts are more than the expected pension. Remove one before you rely on this plan.</p>}
          {shares.length === 0 ? <p className="share-empty">No one is on the plan yet. Add a person on the right. For example, £200 for a parent when the pension arrives, and the rest stays with you.</p> : (
            <div className="share-list">
              {shares.map((share, index) => (
                <div className="share-row" key={share.id}>
                  <i style={{ background: shareColors[index % shareColors.length] }} />
                  <div>
                    <strong>{share.person_name}</strong>
                    <small>{share.kind === "family" ? "Family member" : "Another account"}{share.purpose ? ` · ${share.purpose}` : ""}</small>
                  </div>
                  <div className="share-amount">
                    <strong>{formatMoney(share.amount_gbp, "GBP")}</strong>
                    {place.currency !== "GBP" && <small>{local(share.amount_gbp)}</small>}
                  </div>
                  <button type="button" onClick={() => removeShare(share.id)}>Remove</button>
                </div>
              ))}
            </div>
          )}
          <p className="disclosure"><Icon name="shield" size={16} />When the date arrives, open Transfers and review each amount. Nothing is paid from this page.</p>
        </div>
        <form className="share-form" onSubmit={addShare}>
          <div className="section-title">Add someone</div>
          <p className="section-subtitle">Use the name you will recognise on payday.</p>
          <label>Name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required placeholder="For example, Mum" /></label>
          <span className="share-label">Who they are</span>
          <div className="share-kind">
            <button type="button" className={kind === "family" ? "on" : ""} onClick={() => setKind("family")}>Family member</button>
            <button type="button" className={kind === "account" ? "on" : ""} onClick={() => setKind("account")}>Another account</button>
          </div>
          <label>Pounds from this pension<input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="200" required /></label>
          <label>What it is for<input value={purpose} onChange={(event) => setPurpose(event.target.value)} maxLength={140} placeholder="School fees, rent, upkeep" /></label>
          {error && <p className="auth-error">{error}</p>}
          <Button type="submit" icon="plus" disabled={busy}>{busy ? "Saving" : "Add to the plan"}</Button>
        </form>
      </div>
    </>
  );
}

type PensionAccount = { id: string; provider: string; country: string; currency: string; balance: number; monthly_contribution: number };

function toGbp(amount: number, currency: string, rates: Record<string, number>) {
  const perPound = rates[currency] ?? (currency === "GBP" ? 1 : 0);
  if (!perPound) return 0;
  return amount / perPound;
}

function projectPension(balance: number, monthly: number, annualPercent: number, years: number) {
  const months = Math.max(0, Math.round(years * 12));
  const rate = annualPercent / 100 / 12;
  const contributed = monthly * months;
  if (months === 0) return { projected: balance, contributed: 0, growth: 0 };
  if (rate === 0) return { projected: balance + contributed, contributed, growth: 0 };
  const projected = balance * (1 + rate) ** months + monthly * (((1 + rate) ** months - 1) / rate);
  return { projected, contributed, growth: Math.max(0, projected - balance - contributed) };
}

function usePensionAccounts() {
  const [accounts, setAccounts] = useState<PensionAccount[]>([]);
  const [ready, setReady] = useState(false);
  const load = useCallback(() => {
    supabase.from("pension_accounts").select("id, provider, country, currency, balance, monthly_contribution").order("created_at").then(({ data }) => {
      setAccounts((data ?? []).map((row) => ({ id: String(row.id), provider: String(row.provider), country: String(row.country), currency: String(row.currency), balance: Number(row.balance), monthly_contribution: Number(row.monthly_contribution) })));
      setReady(true);
    });
  }, []);
  useEffect(() => { load(); }, [load]);
  return { accounts, ready, reload: load };
}

function PensionAccounts({ fx }: { fx: FxRate }) {
  const { accounts, reload } = usePensionAccounts();
  const [editing, setEditing] = useState<string | null>(null);
  const [provider, setProvider] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const [currency, setCurrency] = useState("GBP");
  const [balance, setBalance] = useState("");
  const [monthly, setMonthly] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const reset = () => { setEditing(null); setProvider(""); setCountry("United Kingdom"); setCurrency("GBP"); setBalance(""); setMonthly(""); setError(""); };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const name = provider.trim();
    const held = Math.round(Number(balance) * 100) / 100;
    const eachMonth = monthly.trim() === "" ? 0 : Math.round(Number(monthly) * 100) / 100;
    if (!name) { setError("Enter the pension provider."); return; }
    if (!Number.isFinite(held) || held < 0) { setError("Enter the current balance."); return; }
    if (!Number.isFinite(eachMonth) || eachMonth < 0) { setError("Enter the monthly contribution, or leave it blank."); return; }
    setBusy(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) { setBusy(false); setError("Log in again, then save the account."); return; }
    const payload = { provider: name, country, currency, balance: held, monthly_contribution: eachMonth };
    const result = editing
      ? await supabase.from("pension_accounts").update(payload).eq("id", editing)
      : await supabase.from("pension_accounts").insert({ ...payload, user_id: userId });
    setBusy(false);
    if (result.error) { setError(result.error.message); return; }
    reset();
    reload();
  };
  const remove = async (id: string) => {
    await supabase.from("pension_accounts").delete().eq("id", id);
    if (editing === id) reset();
    reload();
  };
  const edit = (account: PensionAccount) => {
    setEditing(account.id);
    setProvider(account.provider);
    setCountry(account.country);
    setCurrency(account.currency);
    setBalance(String(account.balance));
    setMonthly(String(account.monthly_contribution));
  };
  const gbp = accounts.reduce((sum, account) => sum + toGbp(account.balance, account.currency, fx.rates), 0);
  return (
    <section className="recorded-pensions">
      <div className="page-intro">
        <div>
          <div className="eyebrow">Accounts you entered</div>
          <div className="section-title">Keep each pension in one list.</div>
          <p className="subtitle">Type the provider, country, currency, balance, and monthly contribution. These rows are your notes. They are not connected to the pension provider.</p>
        </div>
        <div className="recorded-total"><small>Combined, in pounds</small><strong>{formatMoney(gbp, "GBP")}</strong><span>{accounts.length} account{accounts.length === 1 ? "" : "s"} · {fx.live ? "live rate" : "saved rate"}</span></div>
      </div>
      <div className="share-layout">
        <div className="share-board">
          {accounts.length === 0 ? <p className="share-empty">No pension account yet. Add one on the right. The illustrative payments further down stay sample figures.</p> : accounts.map((account) => (
            <div className="share-row" key={account.id}>
              <i />
              <div>
                <strong>{account.provider}</strong>
                <small>{account.country} · {account.currency} · {formatMoney(account.monthly_contribution, account.currency)} a month · entered by you</small>
              </div>
              <div className="share-amount"><strong>{formatMoney(account.balance, account.currency)}</strong><small>{formatMoney(toGbp(account.balance, account.currency, fx.rates), "GBP")}</small></div>
              <div className="row-actions"><button type="button" onClick={() => edit(account)}>Edit</button><button type="button" onClick={() => remove(account.id)}>Remove</button></div>
            </div>
          ))}
        </div>
        <form className="share-form" onSubmit={save}>
          <div className="section-title">{editing ? "Edit this account" : "Add a pension account"}</div>
          <label>Provider<input value={provider} onChange={(event) => setProvider(event.target.value)} maxLength={80} required placeholder="Scheme or provider name" /></label>
          <label>Country<input value={country} onChange={(event) => setCountry(event.target.value)} maxLength={60} required /></label>
          <label>Currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}>{currencies.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.name}</option>)}</select></label>
          <label>Current balance<input inputMode="decimal" value={balance} onChange={(event) => setBalance(event.target.value)} required placeholder="0" /></label>
          <label>Monthly contribution<input inputMode="decimal" value={monthly} onChange={(event) => setMonthly(event.target.value)} placeholder="0" /></label>
          {error && <p className="auth-error">{error}</p>}
          <div className="account-actions">
            <Button type="submit" disabled={busy}>{busy ? "Saving" : editing ? "Save changes" : "Add account"}</Button>
            {editing && <Button variant="secondary" onClick={reset}>Cancel</Button>}
          </div>
        </form>
      </div>
    </section>
  );
}

function PlannerPage({ fx }: { fx: FxRate }) {
  const { accounts } = usePensionAccounts();
  const recorded = accounts.reduce((sum, account) => sum + toGbp(account.balance, account.currency, fx.rates), 0);
  const recordedMonthly = accounts.reduce((sum, account) => sum + toGbp(account.monthly_contribution, account.currency, fx.rates), 0);
  const [age, setAge] = useState("35");
  const [retire, setRetire] = useState("65");
  const [balance, setBalance] = useState("");
  const [monthly, setMonthly] = useState("");
  const [growth, setGrowth] = useState("4");
  const years = Math.max(0, Number(retire) - Number(age));
  const start = balance.trim() === "" ? recorded : Number(balance);
  const eachMonth = monthly.trim() === "" ? recordedMonthly : Number(monthly);
  const rate = Number(growth);
  const valid = Number.isFinite(start) && start >= 0 && Number.isFinite(eachMonth) && eachMonth >= 0 && Number.isFinite(years) && Number.isFinite(rate) && rate >= 0 && rate <= 20;
  const result = valid ? projectPension(start, eachMonth, rate, years) : null;
  return (
    <>
      <DemoNotice />
      <section className="page-intro">
        <div>
          <div className="eyebrow">Estimate only</div>
          <div className="display-title">See what the pension might be worth later.</div>
          <p className="subtitle">This is a projection from the balance, the monthly amount, and a growth assumption you choose. It is not a guaranteed return, and it is not a forecast from a provider.</p>
        </div>
      </section>
      <div className="share-layout">
        <form className="share-form" onSubmit={(event) => event.preventDefault()}>
          <div className="section-title">Your assumptions</div>
          <label>Current age<input inputMode="numeric" value={age} onChange={(event) => setAge(event.target.value)} /></label>
          <label>Age you expect to retire<input inputMode="numeric" value={retire} onChange={(event) => setRetire(event.target.value)} /></label>
          <label>Current balance in pounds<input inputMode="decimal" value={balance} onChange={(event) => setBalance(event.target.value)} placeholder={recorded ? String(Math.round(recorded)) : "0"} /></label>
          <label>Monthly contribution in pounds<input inputMode="decimal" value={monthly} onChange={(event) => setMonthly(event.target.value)} placeholder={recordedMonthly ? String(Math.round(recordedMonthly)) : "0"} /></label>
          <label>Assumed growth each year, percent<input inputMode="decimal" value={growth} onChange={(event) => setGrowth(event.target.value)} /></label>
          <p className="share-empty">Blank balance and contribution fields use the accounts you entered, converted to pounds with the {fx.live ? "live" : "saved"} rate.</p>
        </form>
        <div className="share-board">
          {result ? (
            <>
              <div className="share-summary">
                <div><span>Years left</span><strong>{years}</strong></div>
                <div><span>You would add</span><strong>{formatMoney(result.contributed, "GBP")}</strong></div>
                <div><span>Projected balance</span><strong>{formatMoney(result.projected, "GBP")}</strong></div>
              </div>
              <p className="share-empty">About {formatMoney(result.growth, "GBP")} of that figure is the growth assumption, not money already saved. Change the percent and the estimate changes. A provider can pay a different amount.</p>
            </>
          ) : <p className="share-warn">Use a current age, a later retirement age, and a growth assumption from 0 to 20 percent.</p>}
        </div>
      </div>
    </>
  );
}

const lookChoices: { id: Look; name: string; color: string }[] = [
  { id: "light", name: "Light", color: "#f4f7fb" },
  { id: "dark", name: "Dark", color: "#123028" },
  { id: "black", name: "Black", color: "#111111" },
  { id: "purple", name: "Purple", color: "#6d28d9" },
  { id: "blue", name: "Blue", color: "#1d4ed8" },
  { id: "green", name: "Green", color: "#0f8a62" },
  { id: "gold", name: "Gold", color: "#b45309" },
];

function SettingsPage({ look, setLook, placeId, setPlaceId, places: homePlaces }: { look: Look; setLook: (look: Look) => void; placeId: string; setPlaceId: (id: PlaceId) => void; places: readonly Place[] }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");
    setError("");
    if (password.length < 6) { setError("Use at least 6 characters."); return; }
    if (password !== confirm) { setError("The two passwords do not match."); return; }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) { setError(updateError.message); return; }
    setPassword("");
    setConfirm("");
    setMessage("Your password is updated.");
  };
  return (
    <>
      <DemoNotice />
      <section className="page-intro">
        <div>
          <div className="eyebrow">Settings</div>
          <div className="display-title">Choose how PENNBRIDGE looks and where you live.</div>
          <p className="subtitle">The theme stays on this device. Your country is saved to your account. Profile and log out stay on the initials button.</p>
        </div>
      </section>
      <div className="share-board appearance-board">
        <div className="section-title">Appearance</div>
        <p className="section-subtitle">The pages stay the same. Choose a colour. Light and dark are still here.</p>
        <div className="color-picks">
          {lookChoices.map((choice) => (
            <button type="button" key={choice.id} className={look === choice.id ? "on" : ""} onClick={() => setLook(choice.id)} aria-pressed={look === choice.id}>
              <i style={{ background: choice.color }} aria-hidden="true" />
              <span>{choice.name}</span>
            </button>
          ))}
        </div>
        <label className="share-label">Country you live in</label>
        <div className="theme-picks">
          <select value={placeId} onChange={(event) => setPlaceId(event.target.value as PlaceId)} aria-label="Country you live in">{homePlaces.map((item) => <option key={item.id} value={item.id}>{item.country} · {item.currency}</option>)}</select>
        </div>
      </div>
      <div className="share-layout">
        <form className="share-form" onSubmit={savePassword}>
          <div className="section-title">Password</div>
          <p className="section-subtitle">Choose a new password for this account. PENNBRIDGE never asks for a bank PIN or a one-time bank code.</p>
          <label>New password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={6} required /></label>
          <label>Confirm password<input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" minLength={6} required /></label>
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-note">{message}</p>}
          <Button type="submit" disabled={busy}>{busy ? "Saving" : "Update password"}</Button>
        </form>
        <div className="share-board security-note-card">
          <div className="section-title">What is protected today</div>
          <p className="section-subtitle">Sign-in uses your email and password. The password can be changed here. Two-factor codes, an identity check, and a private document store are not connected. PENNBRIDGE does not ask for a bank PIN.</p>
        </div>
      </div>
    </>
  );
}

function readSupportNotes() {
  try {
    const rows = JSON.parse(window.localStorage.getItem("pennbridge-support") || "[]") as { topic: string; note: string; when: string }[];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function SupportPage() {
  const [topic, setTopic] = useState("A transfer question");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState("");
  const [notes, setNotes] = useState(readSupportNotes);
  const faqs = [
    ["Does PENNBRIDGE send money?", "No. Rates and transfer figures are a preview. A licensed payments company would have to move any real money."],
    ["Where does the rate come from?", "Rates uses a live mid-market feed when it answers, and checks it every minute. If the feed is down, a saved rate is shown."],
    ["Why is the fee not a bank fee?", "The fee on Transfers is a preview figure for this demo. It is not a charge from a bank or a payments company, and nothing is collected."],
    ["Can I see the account holder’s name?", "No. A Nigerian number can show which banks fit it. The name needs a licensed name enquiry, and that is not connected."],
    ["Where do I change the look?", "Open Settings. Light, Dark, Black, Purple, Blue, Green, and Gold keep the same pages and change the colours."],
  ];
  const saveNote = (event: FormEvent) => {
    event.preventDefault();
    const text = note.trim();
    if (!text) return;
    const rows = readSupportNotes();
    rows.unshift({ topic, note: text, when: new Date().toISOString() });
    const next = rows.slice(0, 20);
    window.localStorage.setItem("pennbridge-support", JSON.stringify(next));
    setNotes(next);
    setNote("");
    setSaved("Saved on this device. A support person has not been notified.");
  };
  return (
    <>
      <DemoNotice />
      <section className="page-intro">
        <div>
          <div className="eyebrow">Support</div>
          <div className="display-title">Short answers, and a note you can keep.</div>
          <p className="subtitle">Penny can answer a question now. A note saved here stays on this device. It is not sent to a support desk.</p>
        </div>
      </section>
      <div className="share-layout">
        <div className="share-board">
          <div className="section-title">Questions</div>
          <div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </div>
        <form className="share-form" onSubmit={saveNote}>
          <div className="section-title">Keep a note</div>
          <p className="section-subtitle">Write the question or the complaint. This does not open a live chat, and no one is notified.</p>
          <label>Topic<select value={topic} onChange={(event) => setTopic(event.target.value)}><option>A transfer question</option><option>A pension record</option><option>Sign-in or password</option><option>Something else</option></select></label>
          <label>Note<textarea value={note} onChange={(event) => setNote(event.target.value)} rows={5} required /></label>
          {saved && <p className="auth-note">{saved}</p>}
          <Button type="submit">Save on this device</Button>
        </form>
      </div>
      <section className="share-board saved-notes">
        <div className="section-title">Notes on this device</div>
        <p className="section-subtitle">These stay in this browser. They are not sent to a support desk.</p>
        {notes.length === 0 ? <p className="share-empty">No note saved yet.</p> : notes.map((item) => <div className="check-row" key={item.when + item.note}><div><strong>{item.topic}</strong><small>{item.note}</small></div><span>{easternStamp(item.when)}</span></div>)}
      </section>
    </>
  );
}

function FeaturePage({ page, onLearn, library = guides, onPlan }: { page: "pension" | "family"; onLearn: (id: string) => void; library?: Guide[]; onPlan?: () => void }) {
  const pension = page === "pension";
  const cards = library.filter((guide) => guide.page === page);
  return (
    <>
      <DemoNotice />
      <div className={`feature-hero ${pension ? "pension-hero" : "family-hero"}`}>
        <div className="feature-icon"><Icon name={pension ? "pension" : "family"} size={27} /></div><div className="eyebrow">{pension ? "PensionBridge · Overseas pension centre" : "FamilyBridge"}</div><div className="display-title">{pension ? "Your pension life, across borders." : "Support the people who matter."}</div><p>{pension ? "For people living outside the country where they earned their pension. Organize providers, expected payments, documents and assistance requests in one calm workspace." : "Family invitations are not connected. You can still plan who a pension share is for, and no money moves from this page."}</p><Button icon="arrow" onClick={() => pension ? onLearn(cards[0].id) : onPlan?.()}>{pension ? "Read the overseas pension guide" : "Plan pension shares"}</Button>{pension && onPlan && <button type="button" className="hero-plan" onClick={onPlan}>Plan who receives part of it when it arrives <Icon name="arrow" size={14} /></button>}
      </div>
      <div className="feature-cards">
        {cards.map((guide) => (
          <div className="feature-card" key={guide.id}>
            <span><Icon name={guide.icon} /></span>
            <strong>{guide.title}</strong>
            <p>{guide.summary}</p>
            <button className="learn-more" onClick={() => onLearn(guide.id)}>Learn more <Icon name="arrow" size={14} /></button>
          </div>
        ))}
      </div>
      <div className="workflow-panel"><div><div className="eyebrow">HOW IT WORKS</div><div className="section-title">{pension ? "A clear path from question to assistance" : "Designed for help, not hidden access"}</div></div><div className="workflow-steps">{(pension ? ["Select your pension","Tell us what you need","Review required information","Track your assistance request"] : ["Open pension shares","Name who a share is for","Save the plan on your account","Change the plan later"]).map((step,index) => <div key={step}><span>{index + 1}</span><p>{step}</p>{index < 3 && <i />}</div>)}</div><p className="disclosure"><Icon name="shield" size={16} />{pension ? "PenniBridge assistance requests are not official provider submissions. We do not control or approve pension payments." : "A family invitation is not connected. Planning a share does not give anyone access to money."}</p></div>
    </>
  );
}

function pennyReply(text: string) {
  const question = text.toLowerCase();
  if (/password|forgot|sign in|log in/.test(question)) return "Open Settings with the gear to choose a new password. If you are signed out, use Forgot password on the lobby and open the link in that email.";
  if (/dark|light|theme|setting|purple|black|blue|green|gold|look/.test(question)) return "The gear in the header opens Settings. Appearance has Light, Dark, Black, Purple, Blue, Green, and Gold. The pages stay the same. The country you live in is there too.";
  if (/sample|calendar|june|july|date/.test(question)) return "The June and July rows are samples. They stay only until you save your own pension. After that, the overview shows the provider and amounts you entered. A real payment date is not stored.";
  if (/rate|naira|currency|gbp/.test(question)) return "Rates shows a live mid-market rate and checks it every minute. It is a guide. PENNBRIDGE does not exchange the money.";
  if (/send|transfer|money|pay|bank|name/.test(question)) return "Transfers can preview a figure and show which Nigerian banks fit a number. PENNBRIDGE does not hold money, send it, or look up the account holder’s name.";
  if (/pension|provider|balance|notice|bell/.test(question)) return "Open My pensions and save the provider, the balance you already know, and a monthly amount if you have one. The bell then lists those records. It is not a connection to the pension company.";
  return "Ask about adding a pension, rates, settings, or what this app does not do. PENNBRIDGE does not hold or send money.";
}

function PennyAssistant({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const [answer, setAnswer] = useState("Ask a short question. These are saved answers, not a live person.");
  const [draft, setDraft] = useState("");
  const questions = ["How do I add a pension?", "Does this app send money?", "Where is dark mode?"];
  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setAnswer(pennyReply(trimmed));
    setDraft("");
  };
  return <>
    <button className="penny-fab" onClick={() => setOpen(!open)} aria-label="Open Penny assistant"><Icon name={open ? "close" : "spark"} size={22} /></button>
    {open && <div className="penny-window"><div className="penny-head"><span><Icon name="spark" /></span><div><strong>Penny</strong><small>Short answers</small></div><i>Saved replies</i></div><div className="penny-body"><div className="assistant-message">{answer}</div><form className="penny-ask" onSubmit={(event) => { event.preventDefault(); ask(draft); }}><input value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="Ask Penny" placeholder="Ask about pensions, rates, or settings" /><button type="submit">Send</button></form><div className="suggestion-label">Try asking</div>{questions.map((question) => <button key={question} onClick={() => ask(question)}>{question}<Icon name="chevron" size={15} /></button>)}</div><div className="penny-foot"><Icon name="shield" size={14} /> Saved answers only. Not a live person.</div></div>}
  </>;
}

export default function App() {
  const fx = useFxRate();
  const [placeId, setPlaceId] = useState<PlaceId>("NG");
  const [look, setLook] = useState<Look>(readLook);
  const theme = darkLooks.has(look) ? "dark" : "light";
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [placeRows, setPlaceRows] = useState<Place[]>([...places]);
  const [guideRows, setGuideRows] = useState<Guide[]>([...guides]);
  const place = placeRows.find((item) => item.id === placeId) ?? placeRows[0];
  const [page, setPage] = useState("overview");
  const [guideId, setGuideId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pennyOpen, setPennyOpen] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signUpOpen, setSignUpOpen] = useState(false);
  const [lobbyView, setLobbyView] = useState<"home" | "docs" | "plans" | "terms" | "privacy">("home");
  const [path, setPath] = useState(currentPath);
  const [staff, setStaff] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [consent, setConsent] = useState(() => window.localStorage.getItem("pennbridge-consent") === "saved");
  const [profileName, setProfileName] = useState<string | null>(null);
  const [choosingPassword, setChoosingPassword] = useState(false);
  const clearFocus = useCallback(() => setFocus(null), []);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setAuthReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => onPasswordRecovery(() => setChoosingPassword(true)), []);
  useEffect(() => {
    const sync = () => setPath(currentPath());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => listenForInstall(setInstallPrompt), []);
  useEffect(() => {
    if (!session) { setStaff(false); return; }
    supabase.from("staff_members").select("user_id").eq("user_id", session.user.id).maybeSingle().then(({ data }) => setStaff(Boolean(data)));
  }, [session]);
  useEffect(() => {
    document.documentElement.dataset.look = look;
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("pennbridge-look", look);
    window.localStorage.setItem("pennbridge-theme", theme);
  }, [look, theme]);
  useEffect(() => {
    if (!session) { setSettingsLoaded(false); return; }
    let cancel = false;
    supabase.from("user_settings").select("theme, residence_id").eq("user_id", session.user.id).maybeSingle().then(({ data }) => {
      if (cancel) return;
      if (!window.localStorage.getItem("pennbridge-look") && (data?.theme === "dark" || data?.theme === "light")) setLook(data.theme);
      const residence = data?.residence_id;
      if (typeof residence === "string" && places.some((item) => item.id === residence)) setPlaceId(residence as PlaceId);
      setSettingsLoaded(true);
    });
    return () => { cancel = true; };
  }, [session]);
  useEffect(() => {
    if (!session || !settingsLoaded) return;
    supabase.from("user_settings").upsert({ user_id: session.user.id, theme, residence_id: placeId, updated_at: new Date().toISOString() });
  }, [session, settingsLoaded, theme, placeId]);
  useEffect(() => {
    if (!session) {
      setProfileName(null);
      return;
    }
    supabase.from("profiles").select("display_name").eq("id", session.user.id).maybeSingle().then(({ data }) => {
      setProfileName(typeof data?.display_name === "string" && data.display_name.trim() ? data.display_name : null);
    });
  }, [session]);
  useEffect(() => {
    if (!session) return;
    readCatalog<Place>("residence_places").then((rows) => { if (rows?.length) setPlaceRows(rows.filter((row): row is Place => places.some((item) => item.id === row.id))); });
    readCatalog<Guide>("guides").then((rows) => { if (rows?.length) setGuideRows(rows); });
  }, [session]);
  const displayName = session?.user.user_metadata?.display_name;
  const rawName = profileName || (typeof displayName === "string" && displayName.trim() ? displayName : null) || session?.user.email || null;
  const signedInName = rawName ? presentName(rawName) : null;
  const guide = guideRows.find((item) => item.id === guideId) ?? null;
  const navigate = (next: string) => { setPage(next); setGuideId(null); setMobileOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const openNotice = (target: string) => { if (target === "rates" || target === "pension" || target === "settings") navigate(target); else { setFocus(target); navigate("overview"); } };
  const openGuide = (id: string) => { setGuideId(id); window.scrollTo({ top: 0, behavior: "smooth" }); };
  if (!authReady) {
    return <div className="lobby lobby-wait"><Logo /></div>;
  }
  const publicPage = path === "/partner" ? <PartnerPage /> : path === "/company" ? <CompanyPage /> : path === "/contact" ? <ContactPage /> : path === "/countries" ? <CountriesPage /> : path === "/install" ? <InstallPage canInstall={Boolean(installPrompt)} onInstall={() => installPrompt?.prompt()} /> : path === "/terms" ? <PublicLegal kind="terms" /> : path === "/privacy" ? <PublicLegal kind="privacy" /> : null;
  const consentBar = consent ? null : <div className="consent-bar"><p>Necessary storage keeps you signed in and remembers the look you chose. Optional analytics stay off. No analytics service is connected.</p><button type="button" className="btn btn-primary" onClick={() => { window.localStorage.setItem("pennbridge-consent", "saved"); setConsent(true); if (session) supabase.from("consent_records").upsert({ user_id: session.user.id, necessary: true, analytics: false, updated_at: new Date().toISOString() }); }}>Save choice</button></div>;
  if (publicPage) return <>{publicPage}{consentBar}</>;
  if (!session) {
    return (
      <>
        {lobbyView === "docs" && <DocsPage onBack={() => setLobbyView("home")} />}
        {lobbyView === "plans" && <PlansPage onBack={() => setLobbyView("home")} />}
        {lobbyView === "terms" && <LegalPage kind="terms" onBack={() => setLobbyView("home")} />}
        {lobbyView === "privacy" && <LegalPage kind="privacy" onBack={() => setLobbyView("home")} />}
        {lobbyView === "home" && <Lobby onSignUp={() => setSignUpOpen(true)} onDocs={() => setLobbyView("docs")} onPlans={() => setLobbyView("plans")} />}
        {signUpOpen && <SignUpModal onClose={() => setSignUpOpen(false)} />}
        {consentBar}
      </>
    );
  }
  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={navigate} accountName={signedInName} onAccount={() => navigate("account")} onSupport={() => navigate("support")} />
      {mobileOpen && <div className="mobile-drawer"><button className="drawer-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu" /><div className="drawer-panel"><div className="drawer-head"><Logo /><button onClick={() => setMobileOpen(false)}><Icon name="close" /></button></div>{navItems.map((item) => <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => navigate(item.id)}><Icon name={item.icon} /><span>{item.label}</span></button>)}</div></div>}
      <main className="main-area">
        <Header page={page} title={guide?.title || (page === "account" ? "Profile" : page === "docs" ? "Guide" : page === "support" ? "Support" : undefined)} setMobileOpen={setMobileOpen} onNotice={openNotice} signedInName={signedInName} onSignUp={() => setSignUpOpen(true)} onAccount={() => navigate("account")} onSettings={() => navigate("settings")} onOpenPage={navigate} />
        <div className="page-content">
          {guide ? <GuidePage guide={guide} onOpen={openGuide} onBack={() => setGuideId(null)} library={guideRows} /> : <>
            {page === "overview" && <Overview setPage={navigate} fx={fx} place={place} setPlaceId={setPlaceId} focus={focus} clearFocus={clearFocus} homePlaces={placeRows} signedInName={signedInName} />}
            {page === "rates" && <RatesPage fx={fx} place={place} />}
            {page === "transfers" && <TransferPage fx={fx} place={place} />}
            {(page === "finance" || page === "bills") && <FinancePage type={page} />}
            {page === "shares" && <SharesPage fx={fx} place={place} />}
            {page === "pension" && <PensionAccounts fx={fx} />}
            {page === "planner" && <PlannerPage fx={fx} />}
            {page === "settings" && <SettingsPage look={look} setLook={setLook} placeId={placeId} setPlaceId={setPlaceId} places={placeRows} />}
            {page === "support" && <MemberSupportPage />}
            {page === "requests" && <RequestsPage />}
            {page === "directory" && <DirectoryPage onRequest={() => navigate("requests")} />}
            {page === "admin" && <AdminDesk />}
            {page === "family" && <FeaturePage page="family" onLearn={openGuide} library={guideRows} onPlan={() => navigate("shares")} />}
            {page === "account" && <AccountPage session={session} onSignUp={() => setSignUpOpen(true)} />}
            {page === "docs" && <DocsPage />}
            {page === "plans" && <PlansPage />}
            {page === "terms" && <LegalPage kind="terms" />}
            {page === "privacy" && <LegalPage kind="privacy" />}
          </>}
        </div>
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation">{mobileNavIds.map((id) => navItems.find((item) => item.id === id)).filter((item) => item != null).map((item) => <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => navigate(item.id)}><Icon name={item.icon} size={20} /><span>{item.label.replace("Everyday ", "").replace("My ", "")}</span></button>)}</nav>
      {staff && page !== "admin" && <button type="button" className="admin-launch" onClick={() => navigate("admin")}>Admin</button>}
      {consentBar}
      <PennyAssistant open={pennyOpen} setOpen={setPennyOpen} />
      {choosingPassword && <NewPasswordForm onDone={() => setChoosingPassword(false)} />}
      {signUpOpen && <SignUpModal onClose={() => setSignUpOpen(false)} />}
    </div>
  );
}
