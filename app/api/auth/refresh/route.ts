import { NextResponse } from 'next/server';
import { apiRequest, credentials, COOKIE, DashboardApiError } from '@/lib/api';
import { seal } from '@/lib/session-crypto';
import { sameOrigin } from '@/lib/origin';
export async function POST(request:Request){
 if(!sameOrigin(request))return NextResponse.json({message:'Invalid origin'},{status:403});
 const session=await credentials();if(!session)return NextResponse.json({ok:false},{status:401});
 try {
  const {data,headers}=await apiRequest('signin/refresh',{user_id:session.userId,refreshToken:session.refreshToken},session);
  const accessToken=headers.get('dcolartoken')??data.dcolarToken;if(!accessToken)throw new Error('Refresh failed');
  const response=NextResponse.json({ok:true});
  response.cookies.set(COOKIE,seal({...session,accessToken,refreshToken:data.refreshToken??session.refreshToken}),{httpOnly:true,sameSite:'strict',secure:process.env.COOKIE_SECURE==='true',path:'/',maxAge:Math.max(0,Math.floor((session.expires-Date.now())/1000))});return response;
 } catch(e) {return NextResponse.json({ok:false},{status:e instanceof DashboardApiError && [401,403].includes(e.status)?401:503});}
}
