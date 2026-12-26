// Verify every payment with Paystack on the server before granting access.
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
  if (!supabaseUrl || !anonKey || !serviceKey || !secret) {
    return reply({ error: "Payment verification is not configured." }, 503);
  }

  const auth = req.headers.get("Authorization") || "";
  const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) return reply({ error: "Please log in first." }, 401);

  let body: { reference?: string };
  try { body = await req.json(); } catch { return reply({ error: "Invalid request." }, 400); }
  const reference = body.reference;
  if (typeof reference !== "string" || reference.length < 8 || reference.length > 100) {
    return reply({ error: "A valid payment reference is required." }, 400);
  }

  const response = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + secret }
  });
  const result = await response.json().catch(() => null);
  const transaction = result?.data;
  if (!response.ok || !result?.status || transaction?.status !== "success" ||
      transaction?.currency !== "NGN" || transaction?.reference !== reference) {
    return reply({ error: "Paystack has not confirmed this payment as successful." }, 400);
  }

  const metadata = transaction.metadata || {};
  if (metadata.parent_id !== user.id) return reply({ error: "This payment does not belong to this account." }, 403);
  const planCode = metadata.plan_code as keyof typeof catalogue;
  const plan = catalogue[planCode];
  if (!plan || metadata.purchase_kind !== plan.kind) return reply({ error: "The payment details are not recognised." }, 400);

  const expectedAmount = Number(Deno.env.get(plan.amountEnv) || 0);
  if (!Number.isSafeInteger(expectedAmount) || expectedAmount <= 0 || transaction.amount !== expectedAmount) {
    return reply({ error: "The verified payment amount does not match the current price for this option." }, 400);
  }

  const admin = createClient(supabaseUrl, serviceKey);
  const { data: existing } = await admin.from("payment_events").select("parent_id,amount_kobo,status")
    .eq("paystack_reference", reference).maybeSingle();
  if (existing && (existing.parent_id !== user.id || existing.amount_kobo !== transaction.amount)) {
    return reply({ error: "The payment record does not match this account or amount." }, 409);
  }

  const { error: paymentError } = await admin.from("payment_events").upsert({
    parent_id: user.id,
    paystack_reference: reference,
    amount_kobo: transaction.amount,
    currency: "NGN",
    status: "success"
  }, { onConflict: "paystack_reference" });
  if (paymentError) return reply({ error: "Payment was verified but its record could not be saved. Please contact support." }, 500);

  if (plan.kind === "membership") {
    const startsAt = new Date();
    const endsAt = new Date(startsAt);
    if (planCode === "plus_monthly") endsAt.setMonth(endsAt.getMonth() + 1);
    else endsAt.setFullYear(endsAt.getFullYear() + 1);
    const { error } = await admin.from("memberships").upsert({
      parent_id: user.id,
      plan_code: planCode,
      status: "active",
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      paystack_reference: reference
    }, { onConflict: "paystack_reference" });
    if (error) return reply({ error: "Payment verified, but membership activation failed. Please contact support." }, 500);
  } else {
    const { error } = await admin.from("learning_pack_purchases").upsert({
      parent_id: user.id,
      pack_code: planCode,
      status: "active",
      paystack_reference: reference
    }, { onConflict: "paystack_reference" });
    if (error) return reply({ error: "Payment verified, but pack access could not be activated. Please contact support." }, 500);
  }

  return reply({
    success: true,
    message: plan.kind === "membership"
      ? "Payment verified. Premium membership is active."
      : "Payment verified. Your learning pack is now active."
  });
});
