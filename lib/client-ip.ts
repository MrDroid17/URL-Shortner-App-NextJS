import "server-only";
import { createHmac } from "node:crypto";
import { isIPv4, isIPv6 } from "node:net";

function toRateLimitKey(address: string) {
    const ip = address.replace(/^::ffff:(?=\d+\.)/i, "").split("%")[0];
    if (isIPv4(ip)) return ip;
    if (!isIPv6(ip)) return "unknown";

    // One subscriber usually holds a whole /64, so limit by that prefix
    const [head, tail] = ip.split("::");
    const headGroups = head ? head.split(":") : [];
    const tailGroups = tail ? tail.split(":") : [];
    const zeros =
        tail === undefined ? [] : Array(8 - headGroups.length - tailGroups.length).fill("0");

    return [...headGroups, ...zeros, ...tailGroups]
        .slice(0, 4)
        .map((group) => parseInt(group, 16).toString(16))
        .join(":");
}

/**
 * Identifies an anonymous visitor without storing their IP address. Relies on the host
 * overwriting `x-forwarded-for`, as Vercel does; otherwise a client can forge it.
 */
export function hashClientIp(headers: Headers) {
    const secret = process.env.IP_HASH_SECRET;
    if (!secret) throw new Error("IP_HASH_SECRET is not set");

    const address = headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
    return createHmac("sha256", secret).update(toRateLimitKey(address)).digest("hex");
}
