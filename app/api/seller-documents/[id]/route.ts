import { api, ApiError } from "@/lib/api"
import { getApiToken } from "@/lib/session"

/**
 * Opens a seller application's ID document. The API checks that the viewer
 * is the applicant or an admin and returns a link that expires in minutes,
 * so pages can use this address, which never does.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const headers = {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
  }
  try {
    const { id } = await params
    const token = await getApiToken()
    if (!token) throw new ApiError(401, "Please log in to continue")
    const { data } = await api.get<{ url: string }>(
      `/seller-applications/${encodeURIComponent(id)}/document`,
      { auth: token }
    )
    return new Response(null, {
      status: 302,
      headers: { ...headers, Location: data.url },
    })
  } catch (error) {
    const known = error instanceof ApiError
    if (!known) console.error("[documents] could not open:", error)
    return new Response(
      known ? error.message : "We couldn’t open this document. Try again.",
      { status: (known && error.status) || 502, headers }
    )
  }
}
