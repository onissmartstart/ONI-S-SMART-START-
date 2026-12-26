// Paystack checkout initializer. Never expose the Paystack secret or service-role key to the browser.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigin = "https://onissmartstart.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const catalogue = {
  plus_monthly: { amountEnv: "PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO", kind: "membership" },
  plus_yearly: { amountEnv: "PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO", kind: "membership" },
  english_pack: { amountEnv: "PAYSTACK_ENGLISH_PACK_AMOUNT_KOBO", kind: "pack" },
  maths_pack: { amountEnv: "PAYSTACK_MATHS_PACK_AMOUNT_KOBO", kind: "pack" },
  reading_pack: { amountEnv: "PAYSTACK_READING_PACK_AMOUNT_KOBO", kind: "pack" }
} as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const secret = Deno.env.get("PAYSTACK_SECRET_KEY");
  const callback = Deno.env.get("PAYSTACK_CALLBACK_URL");
  if (!supabaseUrl || !anonKey || !serviceKey || !secret || !callback) {
    return reply({ error: "Secure payment settings are not complete yet." }, 503);
  }

  const auth = req.headers.get("Authorization") || "";
  const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user?.email) return reply({ error: "Please log in to your parent account first." }, 401);

  let body: { plan_code?: string };
  try { body = await req.json(); } catch { return reply({ error: "Invalid request." }, 400); }
  const planCode = body.plan_code as keyof typeof catalogue;
  const plan = catalogue[planCode];
  if (!plan) return reply({ error: "Unknown learning plan." }, 400);

  const amount = Number(Deno.env.get(plan.amountEnv) || 0);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return reply({ error: "The price for this option has not been set yet." }, 503);
  }

  let paystackResponse: Response;
  try {
    paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        amount,
        currency: "NGN",
        callback_url: callback,
        metadata: { parent_id: user.id, plan_code: planCode, purchase_kind: plan.kind }
      })
    });
  } catch {
    return reply({ error: "We could not connect to Paystack. Please try again." }, 502);
  }

  const result = await paystackResponse.json().catch(() => null);
  if (!paystackResponse.ok || !result?.status || !result?.data?.reference || !result?.data?.authorization_url) {
    return reply({ error: "Paystack could not start this payment. Please try again." }, 502);
  }

  const admin = createClient(supabaseUrl, serviceKey);
  const { error: recordError } = await admin.from("payment_events").insert({
    parent_id: user.id,
    paystack_reference: result.data.reference,
    amount_kobo: amount,
    currency: "NGN",
    status: "pending"
  });
  if (recordError) {
    return reply({ error: "Checkout was created but could not be safely recorded. Please contact support before retrying." }, 500);
  }

  return reply({ authorization_url: result.data.authorization_url, reference: result.data.reference });
});
