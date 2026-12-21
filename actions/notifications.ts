'use server';
import {requireAdmin} from '@/lib/authz';
import {apiRequest,mutate} from '@/lib/api';
import {notificationAudience} from '@/lib/notification-audience';
import {revalidatePath} from 'next/cache';
export async function saveNotification(_: {message:string},form:FormData){
 await requireAdmin();try{
  const name=String(form.get('name')??'').trim(),body=String(form.get('body')??'').trim();
  if(!name||!body)throw new Error('Title and message are required');
  const id=Number(form.get('id'));
  await mutate('notiTemplate',id?'update':'create',{...(id?{where:{id}}:{}),data:{templateName:name,templateBody:body,userId:[],isEveryone:false,isPush:form.get('push')==='on',isApplication:true,startDate:null,endDate:null,deleteFlag:0}});
  revalidatePath('/dashboard/notifications');return {message:'Notification template saved.'};
 }catch(e){return {message:e instanceof Error?e.message:'Save failed'};}
}
export async function sendNotification(_: {message:string},form:FormData){
 await requireAdmin();try{
  const audience=notificationAudience(form);
  if(form.get('confirmed')!=='on')throw new Error('Confirm the audience before sending');
  await apiRequest('admin/notifications/send',{templateId:form.get('templateId'),...audience});
  revalidatePath('/dashboard/notifications');return {message:'Notification processed. See send history; push delivery depends on the configured delivery service.'};
 }catch(e){return {message:e instanceof Error?e.message:'Send failed'};}
}

export async function previewNotificationAudience(form:FormData):Promise<{count?:number;message:string}>{
 await requireAdmin();try{
  const audience=notificationAudience(form);
  if(!audience.filters)throw new Error('Choose filtered customers');
  const {data}=await apiRequest('admin/notifications/audience',audience.filters);
  return {count:data.count,message:`${data.count} matching customers`};
 }catch(e){return {message:e instanceof Error?e.message:'Preview failed'};}
}
