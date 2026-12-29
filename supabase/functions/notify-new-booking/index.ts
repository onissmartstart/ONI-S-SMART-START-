import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "https://onissmartstart.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
const esc = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("EMAIL_FROM");
  const missing = [
    !url && "SUPABASE_URL",
    !service && "SUPABASE_SERVICE_ROLE_KEY",
    !resendKey && "RESEND_API_KEY",
    !from && "EMAIL_FROM",
  ].filter(Boolean);
  if (missing.length) {
    console.error("New booking notification missing configuration:", missing.join(", "));
    return reply({ sent: false, reason: "The tutoring request email service is missing configuration: " + missing.join(", ") }, 503);
  }

  const admin = createClient(url!, service!, { auth: { persistSession: false, autoRefreshToken: false } });
  const authorization = req.headers.get("Authorization") || "";
  const accessToken = authorization.replace(/^Bearer\\s+/i, "");
  if (!accessToken) return reply({ error: "Please sign in again." }, 401);
  const { data: { user }, error: authError } = await admin.auth.getUser(accessToken);
  if (authError || !user) return reply({ error: "Please sign in again." }, 401);

  let body: { booking_id?: string };
  try { body = await req.json(); } catch { return reply({ error: "Invalid request." }, 400); }
  if (!body.booking_id || typeof body.booking_id !== "string") {
    return reply({ error: "A booking reference is required." }, 400);
  }

  const { data: booking, error } = await admin.from("tutoring_bookings")
    .select("id,parent_id,subject,lesson_mode,preferred_date,preferred_time,frequency,notes,lesson_duration_minutes,child_profiles(nickname,age_band),parent_profiles(parent_name)")
    .eq("id", body.booking_id).eq("parent_id", user.id).maybeSingle();
  if (error || !booking) return reply({ error: "The tutoring request could not be verified." }, 404);

  const child = booking.child_profiles?.nickname || "Child";
  const parent = booking.parent_profiles?.parent_name || "A parent";
  const date = new Date(booking.preferred_date + "T00:00:00").toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#243746;max-width:620px;margin:auto">
      <h2 style="color:#173b5b">ONI'S Smart Start</h2>
      <h3>New tutoring request received</h3>
      <p>A parent has submitted a new tutoring request. Please review it in your Tutor Dashboard.</p>
      <p><strong>Parent:</strong> ${esc(parent)}<br>
      <strong>Child:</strong> ${esc(child)} (${esc(booking.child_profiles?.age_band || "Age not listed")})<br>
      <strong>Subject:</strong> ${esc(booking.subject)}<br>
      <strong>Lesson type:</strong> ${esc(booking.lesson_mode)}<br>
      <strong>Date:</strong> ${esc(date)}<br>
      <strong>Time:</strong> ${esc(booking.preferred_time)} (Lagos time)<br>
      <strong>Duration:</strong> ${esc(String(booking.lesson_duration_minutes || 60))} minutes<br>
      <strong>Frequency:</strong> ${esc(booking.frequency || "One lesson")}<br>
      <strong>Parent's note:</strong> ${esc(booking.notes || "No additional note")}</p>
      <p><strong>Booking reference:</strong> ${esc(booking.id)}</p>
      <p>Please sign in to your Tutor Dashboard to approve or decline this request.</p>
      <p>ONI'S Smart Start booking notifications</p>
    </div>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + resendKey,
      "Content-Type": "application/json",
      "Idempotency-Key": "onis-new-tutoring-request-" + booking.id,
    },
    body: JSON.stringify({
      from,
      to: ["onissmartstart@gmail.com"],
      subject: "New tutoring request | ONI'S Smart Start",
      html,
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Admin request notification failed", response.status, detail);
    return reply({ sent: false, reason: "The request was saved, but the owner notification email could not be sent." }, 502);
  }
  return reply({ sent: true });
});
