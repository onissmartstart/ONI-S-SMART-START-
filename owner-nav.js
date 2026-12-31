const ownerEmail = "onissmartstart@gmail.com";
const ownerLink = document.querySelector("[data-owner-nav]");

function setOwnerVisibility(user) {
  if (!ownerLink) return;
  const isOwner = user?.email?.trim().toLowerCase() === ownerEmail;
  ownerLink.hidden = !isOwner;
  ownerLink.style.setProperty("display", isOwner ? "inline-flex" : "none", "important");
}

setOwnerVisibility(null);
if (window.SmartStart.hasStoredLogin()) {
  const supabase = await window.SmartStart.client();
  const { data: { session } } = await supabase.auth.getSession();
  setOwnerVisibility(session?.user ?? null);
  supabase.auth.onAuthStateChange((_event, nextSession) => setOwnerVisibility(nextSession?.user ?? null));
}
