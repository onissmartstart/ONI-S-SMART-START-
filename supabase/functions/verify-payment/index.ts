// Deploy as a Supabase Edge Function. Uses PAYSTACK_SECRET_KEY and Supabase service-role key as server secrets.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
Deno.serve(async (req) => {
 if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
 const auth = req.headers.get("Authorization") || "";
 const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
 const { data: { user } } = await userClient.auth.getUser();
 if (!user) return Response.json({ error: "Please log in first." }, { status: 401 });
 const { reference } = await req.json();
 if (typeof reference !== "string" || !reference) return Response.json({ error: "Payment reference is required." }, { status: 400 });
 const secret = Deno.env.get("PAYSTACK_SECRET_KEY");
 const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if (!secret || !serviceKey) return Response.json({ error: "Payment verification is not configured." }, { status: 503 });
 const verify = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
 const result = await verify.json();
 if (!verify.ok || !result.status || result.data.status !== "success" || result.data.currency !== "NGN") return Response.json({ error: "Payment could not be verified." }, { status: 400 });
 const metadata = result.data.metadata || {};
 if (metadata.parent_id !== user.id) return Response.json({ error: "This payment does not belong to this account." }, { status: 403 });
 const expected = metadata.plan_code === "plus_monthly" ? Number(Deno.env.get("PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO") || 0) : metadata.plan_code === "plus_yearly" ? Number(Deno.env.get("PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO") || 0) : 0;
 if (!Number.isSafeInteger(expected) || expected <= 0 || result.data.amount !== expected) return Response.json({ error: "Payment amount does not match the selected plan." }, { status: 400 });
 const admin = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);
 const startsAt = new Date();
 const endsAt = new Date(startsAt);
 if (metadata.plan_code === "plus_monthly") endsAt.setMonth(endsAt.getMonth() + 1);
 if (metadata.plan_code === "plus_yearly") endsAt.setFullYear(endsAt.getFullYear() + 1);
 const { error } = await admin.from("memberships").upsert({ parent_id: user.id, plan_code: metadata.plan_code, status: "active", starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), paystack_reference: reference }, { onConflict: "paystack_reference" });
 if (error) return Response.json({ error: "Payment verified, but membership update failed. Please contact support." }, { status: 500 });
 return Response.json({ success: true, message: "Payment verified. Premium access is active." });
});