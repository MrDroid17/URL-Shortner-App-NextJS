import { after, NextResponse, userAgent, type NextRequest } from "next/server";
import { getRedirectLink, recordClick } from "@/data/links";

// canParse rather than URL.parse, which older Node 20 releases lack
function parseUrl(value: string | null | undefined) {
    return value && URL.canParse(value) ? new URL(value) : null;
}

/** Records the visit after the response is sent, so the redirect is not delayed. */
function trackClick(linkId: number, request: NextRequest) {
    const { isBot, device, browser } = userAgent(request);
    // Crawlers and link previews are not people clicking
    if (isBot) return;

    const { headers } = request;
    const referrer = parseUrl(headers.get("referer"))?.hostname || null;
    // Set by Vercel; absent when running elsewhere
    const countryHeader = headers.get("x-vercel-ip-country");
    const country = /^[A-Z]{2}$/.test(countryHeader ?? "") ? countryHeader : null;
    // Desktop browsers report no device type
    const deviceType = device.type ?? (browser.name ? "desktop" : null);
    const browserName = browser.name?.slice(0, 64) ?? null;

    after(async () => {
        try {
            await recordClick(linkId, {
                referrer,
                country,
                device: deviceType,
                browser: browserName,
            });
        } catch (error) {
            console.error("Failed to record a link click", error);
        }
    });
}

export async function GET(
    request: NextRequest,
    { params }: RouteContext<"/[shortCode]">,
) {
    const { shortCode } = await params;
    const link = await getRedirectLink(shortCode);
    const target = parseUrl(link?.originalUrl);

    // Only follow web URLs, never schemes such as javascript: or data:
    if (!link || (target?.protocol !== "http:" && target?.protocol !== "https:")) {
        return new NextResponse("Link not found", { status: 404 });
    }

    // Next.js also answers HEAD with this handler; link checkers are not clicks
    if (request.method === "GET") trackClick(link.id, request);

    // Temporary (307) so every visit comes back here, to be counted and to check expiry
    return NextResponse.redirect(target, 307);
}
