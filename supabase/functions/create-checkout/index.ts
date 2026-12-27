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

  let body: { plan_code?: string; booking_id?: string };
  try { body = await req.json(); } catch { return reply({ error: "Invalid request." }, 400); }
  const admin = createClient(supabaseUrl, serviceKey);
  const isTutoring = typeof body.booking_id === "string";
  let planCode: keyof typeof catalogue | "tutoring" = "tutoring";
  let plan: (typeof catalogue)[keyof typeof catalogue] | null = null;
  let booking: any = null;
  let amount = 0;
  if (isTutoring) {
    const { data, error } = await admin.from("tutoring_bookings").select("id,parent_id,status,payment_status,tutoring_fee_kobo")
      .eq("id", body.booking_id).eq("parent_id", user.id).maybeSingle();
    if (error || !data) return reply({ error: "We could not find this tutoring request." }, 404);
    booking = data;
    if (booking.status !== "awaiting_payment" || !["unpaid","pending","failed"].includes(booking.payment_status)) {
      return reply({ error: "This booking is not currently awaiting payment." }, 409);
    }
    if (booking.payment_status === "pending") {
      const { data: attempts } = await admin.from("payment_events").select("paystack_reference,created_at")
        .eq("booking_id", booking.id).eq("status", "pending").order("created_at", { ascending: false }).limit(1);
      const latest = attempts?.[0];
      if (latest && Date.now() - new Date(latest.created_at).getTime() < 20 * 60 * 1000) {
        return reply({ error: "A Paystack payment attempt is already in progress. If you cancelled it, please wait 20 minutes before trying again." }, 409);
      }
      if (latest) await admin.from("payment_events").update({ status: "expired" }).eq("paystack_reference", latest.paystack_reference);
    }
    amount = Number(booking.tutoring_fee_kobo || 0);
  } else {
    planCode = body.plan_code as keyof typeof catalogue;
    plan = catalogue[planCode as keyof typeof catalogue];
    if (!plan) return reply({ error: "Unknown learning plan." }, 400);
    amount = Number(Deno.env.get(plan.amountEnv) || 0);
  }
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
        metadata: { parent_id: user.id, plan_code: planCode, purchase_kind: isTutoring ? "tutoring" : plan!.kind, ...(isTutoring ? { booking_id: booking.id } : {}) }
      })
    });
  } catch {
    return reply({ error: "We could not connect to Paystack. Please try again." }, 502);
  }

  const result = await paystackResponse.json().catch(() => null);
  if (!paystackResponse.ok || !result?.status || !result?.data?.reference || !result?.data?.authorization_url) {
    return reply({ error: "Paystack could not start this payment. Please try again." }, 502);
  }

  const { error: recordError } = await admin.from("payment_events").insert({
    parent_id: user.id,
    paystack_reference: result.data.reference,
    amount_kobo: amount,
    currency: "NGN",
    status: "pending",
    ...(isTutoring ? { booking_id: booking.id } : {})
  });
  if (recordError) {
    return reply({ error: "Checkout was created but could not be safely recorded. Please contact support before retrying." }, 500);
  }

  if (isTutoring) {
    const { error: bookingUpdateError } = await admin.from("tutoring_bookings").update({ payment_status: "pending" })
      .eq("id", booking.id).eq("parent_id", user.id).eq("status", "awaiting_payment");
    if (bookingUpdateError) return reply({ error: "Checkout was created but the booking could not be updated. Please contact support before retrying." }, 500);
  }
  return reply({ authorization_url: result.data.authorization_url, reference: result.data.reference });
});
