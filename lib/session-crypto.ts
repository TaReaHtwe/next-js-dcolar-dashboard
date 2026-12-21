import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
export type DashboardSession = { userId:string; accessToken: string; refreshToken: string; role: 'owner'|'tenant'; expires: number };
function key() {
 const secret = process.env.DASHBOARD_SESSION_SECRET;
 if (!secret || secret.length < 32) throw new Error('DASHBOARD_SESSION_SECRET must contain at least 32 characters');
 return createHash('sha256').update(secret).digest();
}
export function seal(session: DashboardSession) {
 const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key(),iv);
 const bytes=Buffer.concat([cipher.update(JSON.stringify(session)),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString('base64url');
}
export function unseal(value: string): DashboardSession | null {
 try {
  const bytes=Buffer.from(value,'base64url'), decipher=createDecipheriv('aes-256-gcm',key(),bytes.subarray(0,12));
  decipher.setAuthTag(bytes.subarray(12,28));
  const session=JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()]).toString());
  if(!Number.isFinite(session.expires) || typeof session.userId!=='string' || typeof session.refreshToken!=='string' || session.expires<Date.now() || !['owner','tenant'].includes(session.role) || typeof session.accessToken!=='string')return null;
  return session;
 } catch {return null;}
}
