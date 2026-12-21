'use server';
import {requireAdmin} from '@/lib/authz';
import {apiRequest} from '@/lib/api';
import {revalidatePath} from 'next/cache';
export async function assignShop(_: {message:string},form:FormData){
 await requireAdmin();try{await apiRequest('admin/memberships',{userId:form.get('userId'),tenantId:form.get('tenantId')});revalidatePath('/dashboard/users');return {message:'Shop assigned. The staff member must sign in again.'};}catch(e){return {message:e instanceof Error?e.message:'Assignment failed'};}
}
