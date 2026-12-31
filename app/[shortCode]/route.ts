import { NextResponse, type NextRequest } from "next/server";
import { getRedirectUrl } from "@/data/links";

export async function GET(
    _request: NextRequest,
    { params }: RouteContext<"/[shortCode]">,
) {
    const { shortCode } = await params;
    const originalUrl = await getRedirectUrl(shortCode);
    // canParse rather than URL.parse, which older Node 20 releases lack
    const target =
        originalUrl && URL.canParse(originalUrl) ? new URL(originalUrl) : null;

    // Only follow web URLs, never schemes such as javascript: or data:
    if (target?.protocol !== "http:" && target?.protocol !== "https:") {
        return new NextResponse("Link not found", { status: 404 });
    }

    // Temporary (307) so browsers re-check links that can expire or be disabled
    return NextResponse.redirect(target, 307);
}
