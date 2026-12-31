// The few lines of conversation needed to hand one email to a mail server.
const encoder=new TextEncoder(),decoder=new TextDecoder();
const base64=text=>{let binary="";for(const byte of encoder.encode(text))binary+=String.fromCharCode(byte);return btoa(binary);};
/** Mail servers want headers in short pieces, and a piece must not cut a letter or an emoji's code in half. */
function subjectHeader(subject){
 const pieces=[""];
 for(const letter of String(subject).replace(/[\u0000-\u001f\u007f]+/g," ").trim()){if(encoder.encode(pieces.at(-1)+letter).length>39)pieces.push("");pieces[pieces.length-1]+=letter;}
 return "Subject: "+pieces.map(piece=>"=?utf-8?B?"+base64(piece)+"?=").join("\r\n ");
}

export async function talk(socket,{user,password,to,subject,html}){
 if(!/^[^\s<>,;"]+@[^\s<>,;"]+$/.test(to))throw new Error("The address isn't valid.");
 const reader=socket.readable.getReader(),writer=socket.writable.getWriter();let waiting="";
 const expect=async code=>{
  // A reply can take several lines. The last one has a space after its number.
  for(;;){
   const last=waiting.match(/^(\d{3})(?: .*)?\r?\n/m);
   if(last){waiting="";if(last[1]!==code)throw new Error("The mail server said "+last[0].trim());return;}
   const {value,done}=await reader.read();if(done)throw new Error("The mail server closed the connection.");
   waiting+=decoder.decode(value,{stream:true});
  }
 };
 const say=async(line,code)=>{await writer.write(encoder.encode(line+"\r\n"));await expect(code);};
 await expect("220");
 await say("EHLO smart-start","250");
 await say("AUTH PLAIN "+base64("\0"+user+"\0"+password),"235");
 await say("MAIL FROM:<"+user+">","250");
 await say("RCPT TO:<"+to+">","250");
 await say("DATA","354");
 await say(["From: ONI'S Smart Start <"+user+">","To: <"+to+">",subjectHeader(subject),"Date: "+new Date().toUTCString().replace("GMT","+0000"),"Message-ID: <"+crypto.randomUUID()+"@smart-start>",
  "MIME-Version: 1.0","Content-Type: text/html; charset=utf-8","Content-Transfer-Encoding: base64","",base64(html).replace(/.{76}/g,"$&\r\n"),"."].join("\r\n"),"250");
 await writer.write(encoder.encode("QUIT\r\n")).catch(()=>{});
}
