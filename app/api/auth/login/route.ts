import { NextResponse } from 'next/server';
import { apiRequest, COOKIE } from '@/lib/api';
import { seal } from '@/lib/session-crypto';
import { sameOrigin } from '@/lib/origin';
export async function POST(request:Request) {
 if(!sameOrigin(request))return NextResponse.json({message:'Invalid origin'},{status:403});
 try {
  const {userId,password,role}=await request.json();
  if(!['owner','tenant'].includes(role) || typeof userId!=='string' || typeof password!=='string')return NextResponse.json({message:'Invalid credentials'},{status:400});
  const {data,headers}=await apiRequest('signin',{user_id:userId.trim(),password},{accessToken:'',role});
  const accessToken=headers.get('dcolartoken');
  if(!accessToken || !data.refreshToken)throw new Error('Incomplete sign-in response');
  const response=NextResponse.json({ok:true});
  response.cookies.set(COOKIE,seal({userId:userId.trim(),accessToken,refreshToken:data.refreshToken,role,expires:Date.now()+8*3600000}),{httpOnly:true,sameSite:'strict',secure:process.env.COOKIE_SECURE==='true',path:'/',maxAge:8*3600});
  return response;
 } catch {return NextResponse.json({message:'Sign-in failed. Check your credentials and role, or try again later.'},{status:401});}
}
