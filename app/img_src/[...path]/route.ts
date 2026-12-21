export async function GET(_:Request,{params}:{params:Promise<{path:string[]}>}){
 const {path}=await params;
 if(path.some(p=>!/^[-\w.]+$/.test(p)||p==='..')||! /\.(png|jpe?g|webp)$/i.test(path.at(-1)??''))return new Response('Not found',{status:404});
 const response=await fetch(`${process.env.DCOLAR_API_BASE_URL}/img_src/${path.map(encodeURIComponent).join('/')}`,{signal:AbortSignal.timeout(10000)});
 if(!response.ok)return new Response('Not found',{status:404});
 return new Response(response.body,{headers:{'Content-Type':response.headers.get('content-type')??'image/png','Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'}});
}
