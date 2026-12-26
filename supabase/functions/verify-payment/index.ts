// Verify Paystack directly from the server before granting access.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const catalogue={
 plus_monthly:{amountEnv:"PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO",kind:"membership"},
 plus_yearly:{amountEnv:"PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO",kind:"membership"},
 english_pack:{amountEnv:"PAYSTACK_ENGLISH_PACK_AMOUNT_KOBO",kind:"pack"},
 maths_pack:{amountEnv:"PAYSTACK_MATHS_PACK_AMOUNT_KOBO",kind:"pack"},
 reading_pack:{amountEnv:"PAYSTACK_READING_PACK_AMOUNT_KOBO",kind:"pack"}
};
Deno.serve(async(req)=>{
 if(req.method!=="POST")return new Response("Method not allowed",{status:405});
 const auth=req.headers.get("Authorization")||"";
 const userClient=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:auth}}});
 const {data:{user}}=await userClient.auth.getUser();
 if(!user)return Response.json({error:"Please log in first."},{status:401});
 let body;try{body=await req.json();}catch{return Response.json({error:"Invalid request."},{status:400});}
 const reference=body.reference;
 if(typeof reference!=="string"||!reference)return Response.json({error:"Payment reference is required."},{status:400});
 const secret=Deno.env.get("PAYSTACK_SECRET_KEY"),serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!secret||!serviceKey)return Response.json({error:"Payment verification is not configured."},{status:503});
 const response=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{headers:{Authorization:"Bearer "+secret}});
 const result=await response.json();
 if(!response.ok||!result.status||result.data.status!=="success"||result.data.currency!=="NGN"||result.data.reference!==reference)return Response.json({error:"Payment could not be verified."},{status:400});
 const metadata=result.data.metadata||{};
 if(metadata.parent_id!==user.id)return Response.json({error:"This payment does not belong to this account."},{status:403});
 const plan=catalogue[metadata.plan_code as keyof typeof catalogue];
 if(!plan||metadata.purchase_kind!==plan.kind)return Response.json({error:"The payment details are not recognised."},{status:400});
 const expected=Number(Deno.env.get(plan.amountEnv)||0);
 if(!Number.isSafeInteger(expected)||expected<=0||result.data.amount!==expected)return Response.json({error:"Payment amount does not match the selected option."},{status:400});
 const admin=createClient(Deno.env.get("SUPABASE_URL")!,serviceKey);
 const payment={parent_id:user.id,paystack_reference:reference,amount_kobo:result.data.amount,currency:"NGN",status:"success"};
 const {error:paymentError}=await admin.from("payment_events").upsert(payment,{onConflict:"paystack_reference"});
 if(paymentError)return Response.json({error:"Payment was verified but its record could not be saved. Please contact support."},{status:500});
 if(plan.kind==="membership"){
  const startsAt=new Date(),endsAt=new Date(startsAt);
  if(metadata.plan_code==="plus_monthly")endsAt.setMonth(endsAt.getMonth()+1);
  else endsAt.setFullYear(endsAt.getFullYear()+1);
  const {error}=await admin.from("memberships").upsert({parent_id:user.id,plan_code:metadata.plan_code,status:"active",starts_at:startsAt.toISOString(),ends_at:endsAt.toISOString(),paystack_reference:reference},{onConflict:"paystack_reference"});
  if(error)return Response.json({error:"Payment verified, but membership activation failed. Please contact support."},{status:500});
 }else{
  const {error}=await admin.from("learning_pack_purchases").upsert({parent_id:user.id,pack_code:metadata.plan_code,status:"active",paystack_reference:reference},{onConflict:"paystack_reference"});
  if(error)return Response.json({error:"Payment verified, but pack access could not be activated. Please contact support."},{status:500});
 }
 return Response.json({success:true,message:plan.kind==="membership"?"Payment verified. Premium membership is active.":"Payment verified. Your learning pack is now active."});
});