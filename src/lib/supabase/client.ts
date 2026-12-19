import {createClient, SupabaseClient} from "@supabase/supabase-js";
let client: SupabaseClient|null=null;
export function getSupabase(): SupabaseClient|null{
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key||url.includes("YOUR_PROJECT")) return null;
  if(!client) client=createClient(url,key);
  return client;
}
export const ADMIN_EMAIL=(process.env.NEXT_PUBLIC_ADMIN_EMAIL||"skaliajam12345@gmail.com").toLowerCase();
