import 'server-only';
import { cookies } from 'next/headers';
import { unseal } from './session-crypto';
export const COOKIE='dcolar_dashboard';
export async function credentials() {const jar=await cookies();return unseal(jar.get(COOKIE)?.value??'');}
export async function apiRequest(path: string, body?: unknown, session?: {accessToken:string;role:string}|null) {
 const auth=session===undefined?await credentials():session;
 const base=process.env.DCOLAR_API_BASE_URL;
 const key=process.env.DCOLAR_API_KEY;
 if(!base || !key) throw new Error('Dashboard API connection is not configured');
 const response=await fetch(`${base}/v1/dcolar/en/${auth?.role??'owner'}/${path}`,{
  method:body===undefined?'GET':'POST',cache:'no-store',signal:AbortSignal.timeout(20000),
  headers:{'Content-Type':'application/json','dcolar-Api-Key':key,...(auth?{'dcolar-Token':auth.accessToken}:{})},
  ...(body===undefined?{}:{body:JSON.stringify(body)})
 });
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new DashboardApiError(response.status,data.message??'The operation could not be completed');
 return {data,headers:response.headers};
}
export class DashboardApiError extends Error {constructor(public status:number,message:string){super(message);}}
export async function mutate(entity:string,operation:string,args:unknown) {return (await apiRequest(`admin/${entity}/${operation}`,args)).data;}
