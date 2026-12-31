/* Shared by every page: the menu, the logged-in links, the footer year and the Learning Corner age picker. */
(()=>{
"use strict";
const SS=window.SmartStart,button=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");
if(button&&nav){
 const set=open=>{nav.classList.toggle("open",open);button.setAttribute("aria-expanded",String(open));button.setAttribute("aria-label",open?"Close menu":"Open menu");};
 button.addEventListener("click",()=>set(!nav.classList.contains("open")));
 nav.addEventListener("click",event=>{if(event.target.closest("a"))set(false);});
 document.addEventListener("pointerdown",event=>{if(nav.classList.contains("open")&&!nav.contains(event.target)&&!button.contains(event.target))set(false);});
 document.addEventListener("keydown",event=>{if(event.key==="Escape"&&nav.classList.contains("open")){set(false);button.focus();}});
 matchMedia("(min-width:1161px)").addEventListener("change",()=>set(false));
}
/* These links only save a click. Every private page checks the login itself. */
const user=SS?.login()?.user;
if(user){
 const account=document.querySelector("[data-account-link]");
 if(account){account.href="dashboard.html";account.textContent="Family dashboard";if(location.pathname.endsWith("/dashboard.html"))account.setAttribute("aria-current","page");}
 const owner=user.owner,show=(name,yes)=>document.querySelectorAll("["+name+"]").forEach(link=>{link.hidden=!yes;});
 show("data-owner-link",owner);show("data-family-link",!owner);show("data-visitor-link",false);
}
const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();

const picker=document.querySelector("[data-age-picker]");
if(picker){
 const buttons=[...picker.querySelectorAll("[data-age]")],links=[...document.querySelectorAll("[data-subject-link]")];
 const choose=age=>{
  buttons.forEach(b=>{const active=b.dataset.age===age;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});
  links.forEach(link=>{link.href=link.dataset.subjectLink+".html?age="+encodeURIComponent(age);const label=link.querySelector("[data-age-label]");if(label)label.textContent="Ages "+age.replace("-","–");});
  try{sessionStorage.setItem("smartstart-age",age);}catch{}
 };
 buttons.forEach(b=>b.addEventListener("click",()=>choose(b.dataset.age)));
 let last=null;try{last=sessionStorage.getItem("smartstart-age");}catch{}
 choose(buttons.some(b=>b.dataset.age===last)?last:buttons[0].dataset.age);
}
})();
