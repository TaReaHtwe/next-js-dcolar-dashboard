import { readFile } from 'node:fs/promises';
import { monitorSchema } from '@/lib/monitor';
import { apiRequest, DashboardApiError } from '@/lib/api';
import { getSessionUser } from '@/lib/authz';
import { operationsQuery } from '@/lib/operations';

export const dynamic = 'force-dynamic';
export async function GET(request:Request) {
  const headers = {'Cache-Control':'private, no-store'};
  const fail = (status:number) => Response.json({unavailable:true},{status,headers});
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'owner') return fail(403);
    const params = operationsQuery(new URL(request.url).searchParams);
    if (!params) return fail(400);
    const { data } = await apiRequest('admin/operations?'+params.toString());
    const monitor = await readFile('/var/lib/dcolar-monitor/status.json','utf8')
      .then(raw=>monitorSchema.parse(JSON.parse(raw))).catch(()=>null);
    return Response.json({...data,monitor},{headers});
  } catch (error) {
    return fail(error instanceof DashboardApiError && [400,401,403].includes(error.status)
      ? error.status : 503);
  }
}
