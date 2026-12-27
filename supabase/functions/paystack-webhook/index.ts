// Paystack webhook: validates the signature, re-verifies the transaction, then grants access.
// Configure the Paystack dashboard webhook URL to this function's deployed URL.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { finalizeTutoringPayment } from "../_shared/tutoring-payment.ts";

const catalogue = {
  plus_monthly: { amountEnv: "PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO", kind: "membership" },
  plus_yearly: { amountEnv: "PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO", kind: "membership" },
  english_pack: { amountEnv: "PAYSTACK_ENGLISH_PACK_AMOUNT_KOBO", kind: "pack" },
  maths_pack: { amountEnv: "PAYSTACK_MATHS_PACK_AMOUNT_KOBO", kind: "pack" },
  reading_pack: { amountEnv: "PAYSTACK_READING_PACK_AMOUNT_KOBO", kind: "pack" }
} as const;

function hexToBytes(hex: string): Uint8Array {
  if (!/^[a-f0-9]{128}$/i.test(hex)) return new Uint8Array();
  return new Uint8Array(hex.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)));
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const secret = Deno.env.get("PAYSTACK_SECRET_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!secret || !serviceKey || !supabaseUrl) return new Response("Webhook is not configured", { status: 503 });

  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["verify"]
  );
  const valid = await crypto.subtle.verify(
    "HMAC", key, hexToBytes(signature), new TextEncoder().encode(rawBody)
  );
  if (!valid) return new Response("Invalid signature", { status: 401 });

  let event: any;
  try { event = JSON.parse(rawBody); } catch { return new Response("Invalid JSON", { status: 400 }); }
  if (event.event !== "charge.success") return Response.json({ received: true });

  const reference = event.data?.reference;
  if (typeof reference !== "string" || !reference) return new Response("Missing reference", { status: 400 });

  // Do not trust webhook payload alone. Ask Paystack for the authoritative transaction record.
  const verifiedResponse = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), {
    headers: { Authorization: "Bearer " + secret }
  });
  const verified = await verifiedResponse.json().catch(() => null);
  const tx = verified?.data;
  if (!verifiedResponse.ok || !verified?.status || tx?.status !== "success" ||
      tx?.currency !== "NGN" || tx?.reference !== reference) {
    return new Response("Transaction not verified", { status: 400 });
  }

  const metadata = tx.metadata || {};
  const parentId = metadata.parent_id;
  if (typeof parentId !== "string") return new Response("Unrecognised payment metadata", { status: 400 });
  const admin = createClient(supabaseUrl, serviceKey);
  if (metadata.purchase_kind === "tutoring") {
    const bookingId = metadata.booking_id;
    if (typeof bookingId !== "string") return new Response("Missing tutoring booking reference", { status: 400 });
    const { data: booking } = await admin.from("tutoring_bookings")
      .select("id,parent_id,tutoring_fee_kobo,status").eq("id", bookingId).eq("parent_id", parentId).maybeSingle();
    const { data: event } = await admin.from("payment_events")
      .select("parent_id,amount_kobo,booking_id").eq("paystack_reference", reference).maybeSingle();
    if (!booking || !event || event.parent_id !== parentId || event.booking_id !== bookingId ||
        booking.tutoring_fee_kobo !== tx.amount || event.amount_kobo !== tx.amount) {
      return new Response("Tutoring payment does not match its approved booking", { status: 409 });
    }
    const { error: eventError } = await admin.from("payment_events").update({ status: "success" })
      .eq("paystack_reference", reference).eq("parent_id", parentId);
    if (eventError) return new Response("Could not record tutoring payment", { status: 500 });
    const { data: parent } = await admin.auth.admin.getUserById(parentId);
    try {
      await finalizeTutoringPayment(admin, bookingId, parentId, reference, tx.amount, parent?.user?.email || "");
    } catch (error) {
      console.error("Tutoring payment finalisation failed", error);
      return new Response("Payment verified but tutoring finalisation needs attention", { status: 500 });
    }
    return Response.json({ received: true });
  }
  const planCode = metadata.plan_code as keyof typeof catalogue;
  const plan = catalogue[planCode];
  if (!plan || metadata.purchase_kind !== plan.kind) return new Response("Unrecognised payment metadata", { status: 400 });
  const expected = Number(Deno.env.get(plan.amountEnv) || 0);
  if (!Number.isSafeInteger(expected) || expected <= 0 || tx.amount !== expected) {
    return new Response("Payment amount mismatch", { status: 400 });
  }
  const { data: existing } = await admin.from("payment_events").select("parent_id,amount_kobo")
    .eq("paystack_reference", reference).maybeSingle();
  if (existing && (existing.parent_id !== parentId || existing.amount_kobo !== tx.amount)) {
    return new Response("Payment record mismatch", { status: 409 });
  }

  const { error: paymentError } = await admin.from("payment_events").upsert({
    parent_id: parentId,
    paystack_reference: reference,
    amount_kobo: tx.amount,
    currency: "NGN",
    status: "success"
  }, { onConflict: "paystack_reference" });
  if (paymentError) return new Response("Could not record payment", { status: 500 });

  if (plan.kind === "membership") {
    const startsAt = new Date();
    const endsAt = new Date(startsAt);
    if (planCode === "plus_monthly") endsAt.setMonth(endsAt.getMonth() + 1);
    else endsAt.setFullYear(endsAt.getFullYear() + 1);
    const { error } = await admin.from("memberships").upsert({
      parent_id: parentId, plan_code: planCode, status: "active",
      starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(),
      paystack_reference: reference
    }, { onConflict: "paystack_reference" });
    if (error) return new Response("Could not activate membership", { status: 500 });
  } else {
    const { error } = await admin.from("learning_pack_purchases").upsert({
      parent_id: parentId, pack_code: planCode, status: "active",
      paystack_reference: reference
    }, { onConflict: "paystack_reference" });
    if (error) return new Response("Could not activate learning pack", { status: 500 });
  }

  return Response.json({ received: true });
});
