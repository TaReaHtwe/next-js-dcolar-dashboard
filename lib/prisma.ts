import 'server-only';
import { PrismaClient } from '@prisma/client';
import { requireSessionUser } from './authz';
const globalForPrisma=global as unknown as {prisma?:PrismaClient};
const base=globalForPrisma.prisma??new PrismaClient({log:['error']});
if(process.env.NODE_ENV!=='production')globalForPrisma.prisma=base;
// SELECT-only connection: writes go through the Java admin API.
export const prisma=base.$extends({query:{$allModels:{async $allOperations({model,operation,args,query}){
 if(!['findUnique','findFirst','findMany','count','aggregate','groupBy','findUniqueOrThrow','findFirstOrThrow'].includes(operation))throw new Error('Use the admin API for writes');
 const user=await requireSessionUser();
 if(user.role==='tenant'){
  const scoped=args as any;
  const tenantId=user.tenantId??'__none__';
  if(['Tenant','TenantAddress','Card','Gift','GiftRedeemHistory','Stamp','UserTenant'].includes(model)){
   scoped.where={...scoped.where,AND:[scoped.where??{}, {tenantId}]};
  }else if(model==='User'){
   const customers=await base.stamp.findMany({where:{tenantId},select:{userId:true},distinct:['userId']});
   scoped.where={...scoped.where,AND:[scoped.where??{}, {role:'client',userId:{in:customers.map(c=>c.userId)}}]};
  }else if(!['BusinessCategory','CardTemplateMaster','CardStatusMaster'].includes(model))throw new Error('Administrator access required');
 }
 return query(args);
}}}});
