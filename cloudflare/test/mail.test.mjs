// A mail server that never answers, and a site with no email set up yet. The first test waits out the 15-second limit.
import {test} from "node:test";import assert from "node:assert/strict";
import {server,soon} from "./helpers.mjs";
for(const [name,mail,most] of [["a mail server that never answers",  "silent",20000],["no email set up yet","",5000]])test(name+": the lesson request is still saved",async()=>{
 const s=await server({mail});try{
  const p=await s.parent(),id=crypto.randomUUID();await s.db.prepare("insert into slots(id,starts_at,ends_at,lesson_mode) values(?,?,?,'Both')").bind(id,soon(9e4),soon(9e4+3600)).run();
  const began=Date.now(),r=await s.api("tutoring",{action:"request_slot",slot_id:id,child_id:p.child.id,subject:"Maths",lesson_mode:"Online",lesson_duration_minutes:60},p.key);
  assert.deepEqual([r.status,r.data.sent],[200,false]);assert.ok(Date.now()-began<most);assert.equal(await s.count("bookings"),1);assert.equal(s.world.mails.length,0);
 }finally{await s.stop();}
});
