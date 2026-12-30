// Serves /ads.txt for AdSense with the site owner's real publisher ID.
// Publisher IDs are public, not secrets. Hardcoded so a wrong env value
// cannot override it.
export function GET() {
  const client = "ca-pub-4672383580038679";
  const body =
    client && /^ca-pub-\d+$/.test(client)
      ? `google.com, ${client.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`
      : "# AdSense not configured yet\n";
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
