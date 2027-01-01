const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

export function formatDate(date: Date) {
  return dateFormat.format(date);
}

export function formatDateTime(date: Date) {
  return `${dateTimeFormat.format(date)} UTC`;
}

export function formatCount(value: number) {
  return value.toLocaleString("en-US");
}

export function formatReferrer(referrer: string | null) {
  if (!referrer) return "Direct";
  // Older rows can hold a full URL rather than a hostname
  return URL.canParse(referrer) ? new URL(referrer).hostname || referrer : referrer;
}

export function formatCountry(code: string | null) {
  if (!code) return "Unknown";
  return countryNames.of(code) ?? code;
}

export function formatDevice(device: string | null) {
  if (!device) return "Unknown";
  return device.charAt(0).toUpperCase() + device.slice(1);
}

export function isExpired(expiresAt: Date | null) {
  return expiresAt !== null && expiresAt <= new Date();
}
