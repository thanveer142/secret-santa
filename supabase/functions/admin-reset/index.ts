import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 if(req.method!=="POST")return new Response(JSON.stringify({error:"Method not allowed"}),{status:405,headers:{...corsHeaders,"Content-Type":"application/json"}});
 try{
  const {admin_key}=await req.json();const expected=Deno.env.get("ADMIN_RESET_KEY");
  if(!expected||typeof admin_key!=="string"||admin_key!==expected)return new Response(JSON.stringify({error:"Unauthorized"}),{status:401,headers:{...corsHeaders,"Content-Type":"application/json"}});
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const {error}=await db.from("secret_santa_assignments").delete().neq("giver","__no_matching_giver__");
  if(error)throw error;
  return new Response(JSON.stringify({success:true}),{status:200,headers:{...corsHeaders,"Content-Type":"application/json"}});
 }catch{return new Response(JSON.stringify({error:"Reset failed"}),{status:500,headers:{...corsHeaders,"Content-Type":"application/json"}})}
});
