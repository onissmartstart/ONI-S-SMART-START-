import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const supabase = createClient("https://osowkxxfntwpauajaarc.supabase.co", "sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9");
const ownerEmail = "onissmartstart@gmail.com";
const ownerLink = document.querySelector("[data-owner-nav]");
async function updateOwnerNav() {
  if (!ownerLink) return;
  ownerLink.style.setProperty("display", "none", "important");
  const { data: { user } } = await supabase.auth.getUser();
  if (user?.email?.toLowerCase() === ownerEmail) {
    ownerLink.style.removeProperty("display");
    ownerLink.hidden = false;
  }
}
updateOwnerNav();
supabase.auth.onAuthStateChange(() => updateOwnerNav());
