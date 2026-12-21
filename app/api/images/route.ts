import { encodeDashboardImage } from '@/lib/image-upload';
import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/authz';
import { credentials } from '@/lib/api';
import { sameOrigin } from '@/lib/origin';
export async function POST(request:Request){
 if(!sameOrigin(request))return NextResponse.json({message:'Invalid origin'},{status:403});
 await requireAdmin();const session=await credentials();
 const length=Number(request.headers.get('content-length')??0);if(length>6*1024*1024)return NextResponse.json({message:'Image too large'},{status:413});
 const body=await request.formData();const file=body.get('file');
 if(!(file instanceof File)||file.size>5*1024*1024)return NextResponse.json({message:'Image must be under 5 MB'},{status:400});
 let encoded:Buffer;
 try { encoded=await encodeDashboardImage(Buffer.from(await file.arrayBuffer()),String(body.get('field')??'')); }
 catch { return NextResponse.json({message:'Use a valid static PNG, JPEG or WebP up to 4096 × 4096 pixels and 5 MB after conversion'},{status:400}); }
 const upload=new FormData();upload.set('file',new Blob([new Uint8Array(encoded)],{type:'image/webp'}),'image.webp');
 const response=await fetch(`${process.env.DCOLAR_API_BASE_URL}/v1/dcolar/en/owner/admin/images`,{method:'POST',body:upload,headers:{'dcolar-Api-Key':process.env.DCOLAR_API_KEY!,'dcolar-Token':session!.accessToken},signal:AbortSignal.timeout(30000)});
 const data=await response.json().catch(()=>({message:'Image upload failed'}));return NextResponse.json(data,{status:response.status});
}
