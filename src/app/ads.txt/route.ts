// Serves /ads.txt for AdSense. Uses NEXT_PUBLIC_ADSENSE_CLIENT when set
// (format ca-pub-XXXXXXXXXXXXXXXX), otherwise the site owner's real
// publisher ID below as fallback. Publisher IDs are public, not secrets.
export function GET() {
  const client =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "ca-pub-4672383580038679";
  const body =
    client && /^ca-pub-\d+$/.test(client)
      ? `google.com, ${client.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`
      : "# AdSense not configured yet\n";
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
