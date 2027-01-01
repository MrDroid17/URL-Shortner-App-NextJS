import "server-only";
import { headers } from "next/headers";

/** The scheme and host the visitor is using, to build full short URLs. */
export async function getRequestOrigin() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0] ?? "http";

  return `${protocol}://${host}`;
}
