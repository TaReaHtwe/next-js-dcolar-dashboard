import Topbar from '@/components/Topbar';
import {requireAdmin} from '@/lib/authz';
import {apiRequest, DashboardApiError} from '@/lib/api';
import {noticeTime} from '@/lib/notification-audience';
import {redirect} from 'next/navigation';

export const dynamic='force-dynamic';

async function save(form:FormData){
  'use server';
  await requireAdmin();
  let result='saved';
  try {
    await apiRequest('admin/support',{
      phone:form.get('phone'), email:form.get('email'), messenger:form.get('messenger'),
      enabled:form.has('enabled'),version:Number(form.get('version'))
    });
  } catch(error){
    result=error instanceof DashboardApiError && error.status===409?'conflict':'failed';
  }
  redirect('/dashboard/settings/support?result='+result);
}

export default async function Support({searchParams}:{searchParams:Promise<{result?:string}>}){
  await requireAdmin();
  const {data}=await apiRequest('admin/support');
  const {result}=await searchParams;
  return <div>
    <Topbar title="System Settings" subtitle="Administrator access"/>
    <div className="max-w-2xl p-5 lg:p-8">
      <form action={save} className="card p-6 space-y-5">
        <header><h2 className="text-lg font-semibold">Customer support</h2>
          <p className="text-sm text-ink-600">These contacts appear on Forgot Password and About DCOLAR. Publish only public support details.</p>
        </header>
        {result==='saved' && <p role="status" className="text-green-800">Support settings saved.</p>}
        {result==='conflict' && <p role="alert">Another administrator saved changes. Review the latest settings below.</p>}
        {result==='failed' && <p role="alert">Save failed. Check the contact formats and try again.</p>}
        <input type="hidden" name="version" value={data.version}/>
        <label className="block">Support phone number
          <input className="input mt-1" name="phone" type="tel" maxLength={32} defaultValue={data.phone}/>
          <span className="text-sm text-ink-600">Use a Myanmar number starting with 09 or an international number starting with +.</span>
        </label>
        <label className="flex gap-2 items-center"><input type="checkbox" name="enabled" defaultChecked={data.enabled}/>Show phone support</label>
        <label className="block">Support email (optional)
          <input type="email" name="email" maxLength={254} className="input mt-1" defaultValue={data.email}/>
        </label>
        <label className="block">Facebook Messenger (optional)
          <input type="url" name="messenger" className="input mt-1" placeholder="https://m.me/yourpage" pattern="https://m[.]me/[A-Za-z0-9._\-]{1,100}" defaultValue={data.messenger}/>
        </label>
        <p className="text-sm text-ink-600">{data.updated?
          'Updated '+noticeTime(new Date(data.updated))+' · Myanmar time · '+data.editor:'No contacts published yet.'}</p>
        <button className="btn-primary" type="submit">Save changes</button>
      </form>
    </div>
  </div>;
}
