(() => {
  const params = new URLSearchParams(location.search);
  const childId = params.get("child");
  const token = sessionStorage.getItem("onis_child_session");
  let profile = null;
  try { profile = JSON.parse(sessionStorage.getItem("onis_child_profile") || "null"); } catch {}
  if (!childId || !token || !profile || profile.id !== childId) return;

  const header = document.querySelector(".site-header");
  const main = document.querySelector("main");
  if (!header || !main) return;

  const menu = header.querySelector(".menu-toggle");
  const nav = header.querySelector("nav");
  if (menu) menu.hidden = true;
  if (nav) nav.hidden = true;
  const brand = header.querySelector(".brand");
  if (brand) { brand.href = "child-mode.html"; brand.setAttribute("aria-label", "Return to my learning space"); }

  const style = document.createElement("style");
  style.textContent = ".child-space-return{max-width:1100px;margin:14px auto 0;padding:0 5%;}.child-space-return a{display:inline-flex;align-items:center;gap:8px;padding:10px 15px;border-radius:12px;background:#eaf5ff;color:#174b73;font-weight:900;text-decoration:none;font-size:14px}.site-header nav[hidden],.site-header .menu-toggle[hidden]{display:none!important}";
  document.head.append(style);

  const bar = document.createElement("div");
  bar.className = "child-space-return";
  const link = document.createElement("a");
  link.href = "child-mode.html";
  link.textContent = "← My learning space";
  bar.append(link);
  header.insertAdjacentElement("afterend", bar);

  fetch("https://osowkxxfntwpauajaarc.supabase.co/functions/v1/child-access", {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": "sb_publishable_HHxxQ1_4vzQayQlF-iHR_w_BCNXwMe9", "x-child-session": token },
    body: JSON.stringify({ action: "validate" })
  }).then(response => {
    if (response.status === 401) {
      sessionStorage.removeItem("onis_child_session");
      sessionStorage.removeItem("onis_child_profile");
      location.replace("child-mode.html");
    }
  }).catch(() => {});
})();