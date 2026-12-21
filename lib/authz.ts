import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { apiRequest, credentials, DashboardApiError } from './api';
export type DashboardRole='owner'|'tenant';
export type SessionUser={name:string;userId:string;role:DashboardRole;tenantId:string|null};
export const getSessionUser=cache(async ():Promise<SessionUser|null>=>{
 const session=await credentials(); if(!session)return null;
 try {
  const {data}=await apiRequest('admin/session',undefined,session);
  return {name:data.username,userId:data.user_id,role:data.role,tenantId:data.tenant_ids?.[0]??null};
 } catch(e) {if(e instanceof DashboardApiError && [401,403].includes(e.status))return null;throw e;}
});
export async function requireSessionUser(){const user=await getSessionUser();if(!user)redirect('/login');return user;}
export async function requireAdmin(){const user=await requireSessionUser();if(user.role!=='owner')redirect('/dashboard');return user;}
export function isAdmin(user:Pick<SessionUser,'role'>|null|undefined){return user?.role==='owner';}
