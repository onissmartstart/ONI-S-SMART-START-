import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://onissmartstart.github.io",
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, accept, accept-profile, content-profile, range, prefer",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const plans: Record<string, { amount: number; label: string; months: number }> = {
  plus_monthly: { amount: 600000, label: "Smart Start Plus · 1 month", months: 1 },
  plus_six_months: { amount: 3000000, label: "Smart Start Plus · 6 months", months: 6 },
  plus_yearly: { amount: 5000000, label: "Smart Start Plus · 1 year", months: 12 }
};
const PACK_PRICE = 1000000;

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}
const makeReference = () => "SSP-" + crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return reply({ error: "Server configuration is incomplete." }, 503);

  const auth = req.headers.get("Authorization") || "";
  const userClient = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return reply({ error: "Please sign in to continue." }, 401);

  let body: any;
  try { body = await req.json(); } catch { return reply({ error: "Invalid request body." }, 400); }
  const admin = createClient(url, service);
  const action = String(body.action || "");

  if (action === "create_request") {
    const purchaseType = body.purchase_type;
    const itemCode = String(body.item_code || "");
    let amount = 0;
    if (purchaseType === "membership" && plans[itemCode]) amount = plans[itemCode].amount;
    else if (purchaseType === "pack" && /^[a-z0-9][a-z0-9_-]{1,79}$/.test(itemCode)) {
      const { data: pack, error: packError } = await admin.from("learning_packs")
        .select("pack_code").eq("pack_code", itemCode).eq("is_published", true).maybeSingle();
      if (packError) return reply({ error: "Could not check whether this learning pack is available." }, 500);
      if (!pack) return reply({ error: "This learning pack is not available for purchase yet." }, 404);
      amount = PACK_PRICE;
    } else return reply({ error: "Choose a valid Smart Start Plus plan or learning pack." }, 400);

    if (purchaseType === "pack") {
      const { data: owned, error: ownedError } = await admin.from("learning_pack_purchases")
        .select("id").eq("parent_id", user.id).eq("pack_code", itemCode).maybeSingle();
      if (ownedError) return reply({ error: "Could not check your existing pack access." }, 500);
      if (owned) return reply({ error: "Your account already owns this learning pack." }, 409);
    }

    const { data: openRequest, error: openError } = await admin.from("premium_purchase_requests")
      .select("id,reference,purchase_type,item_code,amount_kobo,status,created_at")
      .eq("parent_id", user.id).eq("purchase_type", purchaseType).eq("item_code", itemCode)
      .in("status", ["pending", "processing"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (openError) return reply({ error: "We could not check your existing payment request." }, 500);
    if (openRequest?.status === "processing") return reply({ error: "Your previous payment request is currently being reviewed. Please wait for confirmation." }, 409);
    if (openRequest) {
      const { data: bank, error: bankError } = await admin.from("tutor_bank_details")
        .select("bank_name,account_name,account_number").limit(1).maybeSingle();
      if (bankError || !bank) return reply({ error: "Your existing request was found, but bank details are not available. Please contact Ms. Oni and quote " + openRequest.reference + "." }, 503);
      return reply({ request: openRequest, bank, reused: true, instructions: "Use the same reference for your transfer and email your proof of payment to onissmartstart@gmail.com. Access stays locked until Ms. Oni confirms receipt." });
    }

    const parentName = String(user.user_metadata?.parent_name || "").trim().slice(0, 120);
    const { error: profileError } = await admin.from("parent_profiles")
      .upsert({ id: user.id, ...(parentName ? { parent_name: parentName } : {}) }, { onConflict: "id", ignoreDuplicates: true });
    if (profileError) return reply({ error: "Your parent profile could not be prepared. Please contact Ms. Oni." }, 500);

    const reference = makeReference();
    const { data: request, error } = await admin.from("premium_purchase_requests").insert({
      parent_id: user.id, purchase_type: purchaseType, item_code: itemCode,
      amount_kobo: amount, reference, status: "pending"
    }).select("id,reference,purchase_type,item_code,amount_kobo,status,created_at").single();
    if (error) {
      if (error.code === "23505") {
        const { data: existing } = await admin.from("premium_purchase_requests")
          .select("id,reference,purchase_type,item_code,amount_kobo,status,created_at")
          .eq("parent_id", user.id).eq("purchase_type", purchaseType).eq("item_code", itemCode)
          .in("status", ["pending", "processing"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
        if (existing?.status === "processing") return reply({ error: "Your previous payment request is currently being reviewed. Please wait for confirmation." }, 409);
        if (existing) {
          const { data: bank } = await admin.from("tutor_bank_details").select("bank_name,account_name,account_number").limit(1).maybeSingle();
          if (bank) return reply({ request: existing, bank, reused: true, instructions: "Use the same reference for your transfer and email your proof of payment to onissmartstart@gmail.com. Access stays locked until Ms. Oni confirms receipt." });
        }
      }
      console.error("Premium purchase request insert failed", error.message);
      return reply({ error: "Your payment request could not be created. Please try again." }, 500);
    }
    const { data: bank, error: bankError } = await admin.from("tutor_bank_details")
      .select("bank_name,account_name,account_number").limit(1).maybeSingle();
    if (bankError || !bank) return reply({ error: "Your request was created, but bank details are not available. Please contact Ms. Oni and quote " + reference + "." }, 503);
    return reply({ request, bank, instructions: "Transfer the exact amount, then email your proof of payment to onissmartstart@gmail.com. Include the reference shown. Access stays locked until Ms. Oni confirms receipt." });
  }

  if (action === "my_requests") {
    const { data, error } = await admin.from("premium_purchase_requests")
      .select("id,reference,purchase_type,item_code,amount_kobo,status,created_at,reviewed_at,review_note")
      .eq("parent_id", user.id).order("created_at", { ascending: false }).limit(30);
    if (error) return reply({ error: "Your purchase history could not be loaded." }, 500);
    return reply({ requests: data || [] });
  }

  const { data: role } = await admin.from("tutor_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!role) return reply({ error: "This account is not authorised to review premium payments." }, 403);

  if (action === "list_premium_requests") {
    const { data, error } = await admin.from("premium_purchase_requests")
      .select("id,parent_id,purchase_type,item_code,amount_kobo,reference,status,created_at,reviewed_at,review_note,parent_profiles(parent_name)")
      .order("created_at", { ascending: false }).limit(100);
    if (error) return reply({ error: "Premium payment requests could not be loaded." }, 500);
    return reply({ requests: data || [] });
  }

  if (action === "approve_premium_request") {
    const id = String(body.request_id || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return reply({ error: "Invalid payment request." }, 400);
    const { data: request, error: readError } = await admin.from("premium_purchase_requests")
      .select("*").eq("id", id).maybeSingle();
    if (readError || !request) return reply({ error: "Payment request not found." }, 404);
    if (request.status !== "pending") return reply({ error: "This request has already been reviewed. Refresh the list." }, 409);

    const { data: claim, error: claimError } = await admin.from("premium_purchase_requests")
      .update({ status: "processing", reviewed_by: user.id, reviewed_at: new Date().toISOString() })
      .eq("id", id).eq("status", "pending").select("id").maybeSingle();
    if (claimError || !claim) return reply({ error: "This request is already being processed. Refresh the list." }, 409);

    let entitlementId: string | null = null;
    let failure = "";
    if (request.purchase_type === "membership" && plans[request.item_code]) {
      const plan = plans[request.item_code];
      const { data: current } = await admin.from("memberships").select("ends_at")
        .eq("parent_id", request.parent_id).eq("status", "active").gt("ends_at", new Date().toISOString())
        .order("ends_at", { ascending: false }).limit(1).maybeSingle();
      const now = new Date();
      const starts = current?.ends_at && new Date(current.ends_at) > now ? new Date(current.ends_at) : now;
      const ends = addMonths(starts, plan.months);
      const { data: membership, error } = await admin.from("memberships").insert({
        parent_id: request.parent_id, plan_code: request.item_code, status: "active",
        starts_at: starts.toISOString(), ends_at: ends.toISOString(), paystack_reference: null
      }).select("id").single();
      if (error) failure = "Membership activation failed.";
      else entitlementId = membership.id;
    } else if (request.purchase_type === "pack" && /^[a-z0-9][a-z0-9_-]{1,79}$/.test(request.item_code)) {
      const { data: purchase, error } = await admin.from("learning_pack_purchases").insert({
        parent_id: request.parent_id, pack_code: request.item_code, purchase_request_id: request.id
      }).select("id").single();
      if (error) failure = error.code === "23505" ? "This pack is already owned by this parent." : "Learning pack activation failed.";
      else entitlementId = purchase.id;
    } else failure = "The purchase item is no longer valid.";

    if (failure) {
      await admin.from("premium_purchase_requests").update({ status: "pending", reviewed_by: null, reviewed_at: null })
        .eq("id", id).eq("status", "processing");
      return reply({ error: failure }, 500);
    }
    const { error: finishError } = await admin.from("premium_purchase_requests").update({
      status: "approved", reviewed_by: user.id, reviewed_at: new Date().toISOString(),
      ...(request.purchase_type === "membership" ? { membership_id: entitlementId } : { pack_purchase_id: entitlementId })
    }).eq("id", id).eq("status", "processing");
    if (finishError) return reply({ error: "Access was activated, but the request status could not be updated. Please contact support before retrying." }, 500);
    return reply({ success: true, message: "Payment approved and access activated." });
  }

  if (action === "reject_premium_request") {
    const id = String(body.request_id || "");
    const note = String(body.review_note || "").slice(0, 500);
    if (!/^[0-9a-f-]{36}$/i.test(id)) return reply({ error: "Invalid payment request." }, 400);
    const { data, error } = await admin.from("premium_purchase_requests").update({
      status: "rejected", reviewed_by: user.id, reviewed_at: new Date().toISOString(), review_note: note || "Payment was not confirmed."
    }).eq("id", id).eq("status", "pending").select("id").maybeSingle();
    if (error || !data) return reply({ error: "This request could not be rejected. It may already have been reviewed." }, 409);
    return reply({ success: true, message: "Payment request rejected." });
  }

  return reply({ error: "Unknown action." }, 400);
});