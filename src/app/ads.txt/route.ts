// Serves /ads.txt for AdSense once NEXT_PUBLIC_ADSENSE_CLIENT is set
// (format ca-pub-XXXXXXXXXXXXXXXX). Without a real publisher ID it serves
// only a comment — never a fake ID.
export function GET() {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  const body =
    client && /^ca-pub-\d+$/.test(client)
      ? `google.com, ${client.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`
      : "# AdSense not configured yet\n";
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
