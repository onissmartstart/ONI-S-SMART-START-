// Runs every server test: node cloudflare/test/run.mjs
// The one tool it needs (miniflare, Cloudflare's local server) goes in your computer's temporary folder, not in this project.
import {spawnSync} from "node:child_process";
import {existsSync,mkdirSync,readdirSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
const here=import.meta.dirname,tools=process.env.TEST_TOOLS||path.join(tmpdir(),"smart-start-test-tools");
if(!existsSync(path.join(tools,"node_modules/miniflare"))){
 mkdirSync(tools,{recursive:true});console.log("Getting the test server ready (first time only)…");
 const done=spawnSync("npm",["install","--prefix",tools,"--no-audit","--no-fund","--silent","miniflare@5"],{stdio:"inherit"});
 if(done.status)process.exit(done.status);
}
const files=readdirSync(here).filter(f=>f.endsWith(".test.mjs")&&(!process.argv[2]||f.includes(process.argv[2]))).map(f=>path.join(here,f));
process.exit(spawnSync(process.execPath,["--test","--test-reporter="+(process.env.TEST_REPORTER||"dot"),...files],{stdio:"inherit",env:{...process.env,TEST_TOOLS:tools}}).status??1);
