// Secure Paystack checkout. Prices are read only from Supabase Edge Function secrets.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const catalogue = {
 plus_monthly:{amountEnv:"PAYSTACK_PLUS_MONTHLY_AMOUNT_KOBO",kind:"membership"},
 plus_yearly:{amountEnv:"PAYSTACK_PLUS_YEARLY_AMOUNT_KOBO",kind:"membership"},
 english_pack:{amountEnv:"PAYSTACK_ENGLISH_PACK_AMOUNT_KOBO",kind:"pack"},
 maths_pack:{amountEnv:"PAYSTACK_MATHS_PACK_AMOUNT_KOBO",kind:"pack"},
 reading_pack:{amountEnv:"PAYSTACK_READING_PACK_AMOUNT_KOBO",kind:"pack"}
};
Deno.serve(async(req)=>{
 if(req.method!=="POST")return new Response("Method not allowed",{status:405});
 const auth=req.headers.get("Authorization")||"";
 const client=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:auth}}});
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)return Response.json({error:"Please log in to your parent account first."},{status:401});
 let body;try{body=await req.json();}catch{return Response.json({error:"Invalid request."},{status:400});}
 const plan=catalogue[body.plan_code as keyof typeof catalogue];
 if(!plan)return Response.json({error:"Unknown learning plan."},{status:400});
 const secret=Deno.env.get("PAYSTACK_SECRET_KEY");
 const amount=Number(Deno.env.get(plan.amountEnv)||0);
 const callback=Deno.env.get("PAYSTACK_CALLBACK_URL");
 if(!secret||!callback)return Response.json({error:"Secure payment settings are not complete yet."},{status:503});
 if(!Number.isSafeInteger(amount)||amount<=0)return Response.json({error:"The price for this option has not been set yet."},{status:503});
 const response=await fetch("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:"Bearer "+secret,"Content-Type":"application/json"},body:JSON.stringify({email:user.email,amount,currency:"NGN",callback_url:callback,metadata:{parent_id:user.id,plan_code:body.plan_code,purchase_kind:plan.kind}})});
 const result=await response.json();
 if(!response.ok||!result.status)return Response.json({error:"Paystack could not start this payment. Please try again."},{status:502});
 return Response.json({authorization_url:result.data.authorization_url,reference:result.data.reference});
});