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
    return Response.json(data,{headers});
  } catch (error) {
    return fail(error instanceof DashboardApiError && [400,401,403].includes(error.status)
      ? error.status : 503);
  }
}
