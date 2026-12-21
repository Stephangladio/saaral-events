import { NextResponse } from "next/server";
import { authed, token } from "@/lib/auth";
import { album } from "@/lib/data";
const fail=(error:string,status:number)=>NextResponse.json({error},{status});
export async function GET(){return await authed()?NextResponse.json({photos:album}):fail("Please log in.",401);}
export async function POST(req:Request){
  const {code}=await req.json();const t=token();
  if(!t||!process.env.ALBUM_ACCESS_CODE)return fail("Album login is not configured yet.",503);
  if(code!==process.env.ALBUM_ACCESS_CODE)return fail("That access code is not right.",401);
  const res=NextResponse.json({ok:true});
  res.cookies.set("album",t,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",maxAge:86400,path:"/"});
  return res;
}
export async function PUT(req:Request){
  if(!(await authed()))return fail("Please log in.",401);
  const {ids}=await req.json();
  if(!Array.isArray(ids)||!ids.length||!ids.every(id=>album.some(p=>p.id===id)))return fail("Invalid selection.",400);
  const url=process.env.SELECTION_WEBHOOK_URL;
  if(!url)return fail("Submissions are not set up yet. Please contact us.",503);
  const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids,at:new Date().toISOString()})}).catch(()=>null);
  return r?.ok?NextResponse.json({ok:true}):fail("Could not send. Please try again.",502);
}
