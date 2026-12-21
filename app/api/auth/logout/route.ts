import { NextResponse } from 'next/server';
import { apiRequest, COOKIE } from '@/lib/api';
import { getSessionUser } from '@/lib/authz';
import { sameOrigin } from '@/lib/origin';
export async function POST(request:Request){
 if(!sameOrigin(request))return NextResponse.json({message:'Invalid origin'},{status:403});
 try {const user=await getSessionUser();if(user)await apiRequest('signout',{user_id:user.userId});} catch {}
 const response=NextResponse.json({ok:true});response.cookies.delete(COOKIE);return response;
}
