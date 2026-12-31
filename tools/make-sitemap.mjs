// Writes sitemap.xml: the public pages, then one link for each free activity. Run: node tools/make-sitemap.mjs
import fs from "node:fs";import vm from "node:vm";
const root=new URL("../",import.meta.url),site="https://onissmartstart.github.io/ONI-S-SMART-START-/";
const read=name=>fs.readFileSync(new URL(name,root),"utf8");
const pages=fs.readdirSync(root).filter(f=>f.endsWith(".html")&&/rel="canonical"/.test(read(f))).sort((a,b)=>(b==="index.html")-(a==="index.html")||a.localeCompare(b));
const window={};window.window=window;vm.createContext(window);
for(const [,file] of read("activity.html").matchAll(/src="((?:library|reading-passages|challenge)[a-z-]*\.js)/g))vm.runInContext(read(file),window,{filename:file});
const links=pages.map(f=>f==="index.html"?"":f);
for(const [department,ages] of Object.entries(window.LIBRARY_DATA))for(const [age,items] of Object.entries(ages))items.forEach((_,i)=>links.push("activity.html?department="+department+"&amp;age="+age+"&amp;activity="+i));
fs.writeFileSync(new URL("sitemap.xml",root),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+links.map(l=>"  <url><loc>"+site+l+"</loc></url>\n").join("")+"</urlset>\n");
console.log(pages.length+" pages and "+(links.length-pages.length)+" activities");
