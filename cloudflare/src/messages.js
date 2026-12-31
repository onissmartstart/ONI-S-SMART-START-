// The wording of every email. Everything a person typed goes through esc(), so it can't change the email's layout.
const esc=text=>String(text??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const naira=kobo=>"₦"+(Number(kobo||0)/100).toLocaleString("en-NG");
const longDate=date=>new Date(date+"T12:00:00Z").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
const list=rows=>"<p>"+rows.map(([label,value])=>"<strong>"+label+":</strong> "+esc(value)).join("<br>")+"</p>";
const lesson=b=>list([["Subject",b.subject],["Date",longDate(b.preferred_date)],["Time",b.preferred_time+" (Lagos time)"],["Lesson type",b.lesson_mode]]);
const page=(body,sign=true)=>'<div style="font-family:Arial,sans-serif;line-height:1.6;color:#243746;max-width:620px;margin:auto"><h2 style="color:#173b5b">ONI\'S Smart Start</h2>'+body+(sign?"<p>Warm regards,<br>Mrs Oni<br>ONI'S Smart Start</p>":"")+"</div>";
const hello=b=>"<p>Hello "+esc(b.parent_name||"there")+",</p>";

export const newRequest=b=>({subject:"New lesson request from "+(b.parent_name||b.parent_email),html:page("<p>A parent has asked for a lesson. Open your owner dashboard to approve or decline it.</p>"+
 list([["Parent",(b.parent_name||"")+" "+b.parent_email],["Child",b.nickname+", ages "+b.age_band]])+lesson(b)+list([["Length",b.lesson_duration_minutes+" minutes"],["How often",b.frequency],["Note",b.notes||"None"]]),false)});

export function approved(b,bank){
 const reference="ONI-"+b.id.slice(0,8).toUpperCase(),total=naira(b.tutoring_fee_kobo);
 return {subject:"Your lesson is approved. Here's how to pay",html:page(hello(b)+"<p>Mrs Oni has approved the lesson for <strong>"+esc(b.nickname)+"</strong>.</p>"+lesson(b)+'<h3 style="color:#173b5b">How to pay</h3><ol style="padding-left:20px"><li>Send <strong>'+esc(total)+"</strong> by bank transfer."+
  (bank?list([["Account number",bank.account_number],["Bank",bank.bank_name],["Account name",bank.account_name]]):"<p>The account number is in your family dashboard, under Tutoring.</p>")+"</li><li>Put this reference in the transfer description: <strong>"+reference+'</strong></li><li>Email your receipt to <a href="mailto:onissmartstart@gmail.com?subject='+encodeURIComponent("Payment receipt "+reference)+'">onissmartstart@gmail.com</a>, or just reply to this email.</li></ol><p>Mrs Oni will check that the money has arrived, then email you to confirm the lesson.'+(b.lesson_mode==="Online"?" Your Zoom link will be in that email.":"")+" These details are in your family dashboard too, under Tutoring.</p>")};
}
export const declined=b=>({subject:"About your lesson request",html:page(hello(b)+"<p>Thank you for asking for a lesson for <strong>"+esc(b.nickname)+"</strong>. Sorry, we can't offer this time.</p>"+lesson(b)+"<p>"+esc(b.tutor_response||"Please choose another time on the website.")+"</p>")});
export const paid=b=>({subject:b.zoom_url?"Your lesson is confirmed. Here's your Zoom link":"Your lesson is confirmed",html:page(hello(b)+"<p>We've received your payment, and the lesson for <strong>"+esc(b.nickname)+"</strong> is confirmed.</p>"+lesson(b)+(b.zoom_url?'<p><a href="'+esc(b.zoom_url)+'">Join your Zoom lesson</a></p>':""))});
/** Sent to anyone who asks to create an account or choose a new password. It reads the same either way. */
export const loginCode=(code,minutes)=>({subject:code.slice(0,4)+" "+code.slice(4)+" is your ONI'S Smart Start code",html:page('<p>Type this code on the page where you asked for it:</p><p style="margin:20px 0;font-size:30px;font-weight:bold;letter-spacing:4px;color:#173b5b">'+code.slice(0,4)+" "+code.slice(4)+"</p><p>It works for "+minutes+" minutes. Please don't share it. We'll never ask you for it.</p><p>If you didn't ask for a code, you can ignore this email. Nobody can get in without it.</p>",false)});
