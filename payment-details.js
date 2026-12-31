/* How to pay, step by step. Plus plans, subject packs and tutoring all show this same card.
   The account number comes from the database after login, so it is never written into the website's code. */
(function(){
"use strict";
const SS=window.SmartStart,{el}=SS,email="onissmartstart@gmail.com";
const naira=kobo=>"₦"+(Number(kobo||0)/100).toLocaleString("en-NG",{maximumFractionDigits:0});
function copyButton(label,value){
 const button=el("button",{type:"button",class:"copy-button","aria-label":"Copy "+label.toLowerCase(),text:"Copy"});
 button.addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(value);button.textContent="Copied";}
  catch{getSelection().selectAllChildren(button.previousSibling);button.textContent="Selected";}
  setTimeout(()=>{button.textContent="Copy";},2000);
 });
 return button;
}
const row=(label,value,copy)=>el("div",{class:"pay-row"},el("dt",{text:label}),el("dd",{},el("span",{text:value}),...(copy?[copyButton(label,copy)]:[])));
/* bank: the account to pay into. item: what is being paid for. after: what happens once the money arrives. */
function steps({bank,amount,reference,item,after}){
 const total=naira(amount),account=String(bank.account_number),note="Hello Mrs Oni,\n\nI have paid "+total+" for "+item+".\nMy reference is "+reference+".\n\nMy receipt is attached.\n";
 const mail=el("a",{class:"button primary",href:"mailto:"+email+"?subject="+encodeURIComponent("Payment receipt "+reference)+"&body="+encodeURIComponent(note),text:"Email my receipt"});
 return el("div",{class:"pay-card"},
  el("ol",{class:"pay-steps"},
   el("li",{},el("strong",{text:"Send "+total+" by bank transfer"}),el("p",{text:"Use your banking app or any bank branch."}),
    el("dl",{},row("Account number",account,account.replace(/\s/g,"")),row("Bank",bank.bank_name),row("Account name",bank.account_name),row("Amount",total,String(Number(amount||0)/100)))),
   el("li",{},el("strong",{text:"Add your reference"}),el("p",{text:"Type it in the transfer's description, narration or remark box, so we know the payment is yours."}),
    el("dl",{},row("Reference",reference,reference))),
   el("li",{},el("strong",{text:"Email your receipt"}),el("p",{},"Attach a photo or screenshot of the receipt and send it to "+email+"."),mail)),
  el("p",{class:"pay-after"},el("strong",{text:"What happens next? "}),after));
}
SS.payment={naira,steps};
})();
