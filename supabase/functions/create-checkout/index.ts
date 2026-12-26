// Deploy as a Supabase Edge Function. Set PAYSTACK_SECRET_KEY as a function secret.
// The browser may call this with its signed-in user's access token. Amounts are fixed here, not supplied by the browser.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const plans = { plus_monthly: { amountEnv: "PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO", name: "Smart Start Plus monthly" }, plus_yearly: { amountEnv: "PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO", name: "Smart Start Plus yearly" } };
Deno.serve(async (req) => {
 if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
 const auth = req.headers.get("Authorization") || "";
 const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
 const { data: { user } } = await supabase.auth.getUser();
 if (!user) return Response.json({ error: "Please log in first." }, { status: 401 });
 const { plan_code } = await req.json();
 const plan = plans[plan_code as keyof typeof plans];
 if (!plan) return Response.json({ error: "Unknown plan." }, { status: 400 });
 const secret = Deno.env.get("PAYSTACK_SECRET_KEY");
 const amount = Number(Deno.env.get(plan.amountEnv) || 0);
 if (!Number.isSafeInteger(amount) || amount <= 0) return Response.json({ error: "The selected membership price has not been configured." }, { status: 503 });
 if (!secret) return Response.json({ error: "Payment provider is not configured." }, { status: 503 });
 const response = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ email: user.email, amount, currency: "NGN", callback_url: Deno.env.get("PAYSTACK_CALLBACK_URL"), metadata: { parent_id: user.id, plan_code } }) });
 const payload = await response.json();
 if (!response.ok || !payload.status) return Response.json({ error: "Could not start payment." }, { status: 502 });
 return Response.json({ authorization_url: payload.data.authorization_url, reference: payload.data.reference });
});