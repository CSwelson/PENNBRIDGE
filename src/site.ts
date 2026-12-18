// Change these two values after a domain and mailbox exist. Until then the Netlify address is the public site, and the partnership address does not receive mail.
export const publicSite = "https://pennbridge-qssz.netlify.app";
export const sourceRepo = "https://github.com/CSwelson/PENNBRIDGE";
export const sourceZip = "https://github.com/CSwelson/PENNBRIDGE/archive/refs/heads/main.zip";
export const partnershipEmail = "partnerships@yourdomain.com";

export const requestCountries = [
  "United Kingdom",
  "Nigeria",
  "Ghana",
  "Kenya",
  "South Africa",
  "United States",
  "Canada",
  "Other",
] as const;

export const partnerCategories = [
  "Pension providers and administrators",
  "Banks and financial institutions",
  "International payment providers",
  "Pension advisory companies",
  "Identity verification providers",
  "Technology and API providers",
  "Employers and organisations",
  "Insurance and retirement service providers",
  "Other strategic partners",
] as const;

export const partnershipTypes = [
  "Referral partnership",
  "Technology integration",
  "API partnership",
  "Co-branded service",
  "Distribution partnership",
  "Strategic collaboration",
  "Revenue-sharing discussion",
] as const;

export const publicRoutes = ["/", "/partner", "/company", "/contact", "/countries", "/install", "/terms", "/privacy"] as const;

export function currentPath() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return path;
}

export function go(path: string) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
