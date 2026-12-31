// Points the whole website at its server. Run from the project folder:
//   node tools/set-server.mjs https://smart-start.example.workers.dev
// It updates smart-start-core.js, and on every page the security policy (which only allows this one server) and the early connection.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),wanted=process.argv[2]||"";
const stop=message=>{console.error(message+"\nNothing was changed.");process.exit(1);};
let address;try{address=new URL(wanted);}catch{stop("Give the server's full address, such as https://smart-start.example.workers.dev");}
if(address.protocol!=="https:"||address.origin!==wanted.replace(/\/$/,"").toLowerCase()||address.username||!/^[a-z0-9.-]+$/.test(address.hostname))stop("Use a plain https address with nothing after it, such as https://smart-start.example.workers.dev");
const server=address.origin;

// Work everything out first, so a page that doesn't look right stops the change before any file is saved.
const files=new Map(),change=(name,rules)=>{
 let text=fs.readFileSync(path.join(root,name),"utf8");
 for(const [pattern,next,needed] of rules){
  const found=text.match(new RegExp(pattern,"g"))||[];
  if(found.length>1||(needed&&!found.length))stop(name+": expected "+(needed?"exactly":"at most")+" one match for "+pattern+" but found "+found.length+".");
  text=text.replace(new RegExp(pattern),next);
 }
 files.set(name,text);
};
change("smart-start-core.js",[['const server="https://[^"]+";','const server="'+server+'";',true]]);
const pages=fs.readdirSync(root).filter(name=>name.endsWith(".html"));
for(const page of pages)change(page,[["connect-src https://[^;\"]+;","connect-src "+server+";",true],['<link rel="preconnect" href="https://[^"]+" crossorigin>','<link rel="preconnect" href="'+server+'" crossorigin>',false]]);
for(const [name,text] of files)fs.writeFileSync(path.join(root,name),text);
console.log("The website now uses "+server+" ("+pages.length+" pages updated).");
