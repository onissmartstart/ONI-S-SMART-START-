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
/* Gentle movement. The styles are in site-shell.css; this adds the toys and the button that pauses everything. */
const still=matchMedia("(prefers-reduced-motion:reduce)").matches,footer=document.querySelector(".site-footer"),make=(cls,text="",colour="")=>{const node=document.createElement("span");node.className=cls;node.textContent=text;if(colour)node.style.setProperty("--c",colour);return node;};
const BLUE="#2470ad",CORAL="#e8704a",GREEN="#2f8a5b",PURPLE="#6a56c0";
const block=(text,colour)=>()=>make("toy block",text,colour),bead=colour=>()=>make("toy bead","",colour);
const star=()=>{const node=make("toy star"),ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");svg.setAttribute("viewBox","356 6 52 50");path.setAttribute("fill","#ffd166");path.setAttribute("stroke","#ffd166");path.setAttribute("stroke-width","4");path.setAttribute("stroke-linejoin","round");path.setAttribute("d","m382 10 6.800 13.800 15.200 2.200-11 10.700 2.600 15.100L382 44.700l-13.600 7.100 2.600-15.100-11-10.700 15.200-2.200Z");svg.append(path);node.append(svg);return node;};
/* Each heading gets toys that belong to it. Pages with questions are left out on purpose. */
const TOYS=[[".english-hero",[block("a",BLUE),block("b",CORAL),star,bead(BLUE)]],[".maths-hero",[block("3",CORAL),block("+",BLUE),bead(CORAL),bead("#3f7fd0")]],[".reading-hero",[block("?",GREEN),star,block("!",CORAL),bead(GREEN)]],
 [".corner-hero",[block("a",BLUE),block("2",CORAL),star,bead(CORAL)]],[".price-head,.guide-head",[bead(BLUE),star,bead(CORAL),bead("#5ab37e")]],[".pack-hero",[bead(PURPLE),star]]];
const PAIR=[star,bead(CORAL)],layers=[],asks=/\/(activity|premium-activity-2-3|understanding-check|topic-help|printables|learning-profile|play-studio|admin)\.html$/.test(location.pathname);
const layer=(host,toys,cls="")=>{const box=make(("toys "+cls).trim());box.setAttribute("aria-hidden","true");box.append(...toys.map(toy=>toy()));host.classList.add("with-toys");host.append(box);layers.push(box);};
if(!asks){
 for(const [where,toys] of TOYS){const host=document.querySelector(where);if(host)layer(host,toys);}
 const heading=document.querySelector("main.account-page:not(.dashboard-page)");if(heading?.querySelector(".account-heading"))layer(heading,PAIR,"pair");
 if(footer){const row=make("name-blocks");row.setAttribute("aria-hidden","true");row.append(...[["O",BLUE],["N",CORAL],["I",GREEN]].map(([letter,colour])=>block(letter,colour)()));footer.prepend(row);}
}
/* On a computer the toys lean a little towards the pointer. */
if(layers.length&&!still&&matchMedia("(hover:hover) and (pointer:fine)").matches){
 let waiting=false,x=0,y=0;
 addEventListener("pointermove",event=>{x=event.clientX/innerWidth*2-1;y=event.clientY/innerHeight*2-1;if(waiting)return;waiting=true;requestAnimationFrame(()=>{waiting=false;for(const box of layers){box.style.setProperty("--x",x.toFixed(2));box.style.setProperty("--y",y.toFixed(2));}});},{passive:true});
}
const calmKey="smartstart-calm",calm=on=>{document.documentElement.classList.toggle("calm",on);try{on?localStorage.setItem(calmKey,"yes"):localStorage.removeItem(calmKey);}catch{}};
let resting=false;try{resting=localStorage.getItem(calmKey)==="yes";}catch{}
if(resting)calm(true);
if(footer&&!still){
 const pause=document.createElement("button"),label=()=>{pause.textContent=resting?"Let the pictures move":"Pause the moving pictures";};pause.type="button";pause.className="calm-button";label();
 pause.addEventListener("click",()=>{resting=!resting;calm(resting);label();});(footer.querySelector(".footer-inner>div")||footer).append(pause);
}
})();
