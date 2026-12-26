import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const supabase = createClient(
  "https://osowkxxfntwpauajaarc.supabase.co",
  "sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9"
);
const ownerEmail = "onissmartstart@gmail.com";
const ownerLink = document.querySelector("[data-owner-nav]");

function setOwnerVisibility(user) {
  if (!ownerLink) return;
  const isOwner = user?.email?.trim().toLowerCase() === ownerEmail;
  ownerLink.hidden = !isOwner;
  ownerLink.style.setProperty("display", isOwner ? "inline-flex" : "none", "important");
}

const { data: { session } } = await supabase.auth.getSession();
setOwnerVisibility(session?.user ?? null);
supabase.auth.onAuthStateChange((_event, nextSession) => {
  setOwnerVisibility(nextSession?.user ?? null);
});
