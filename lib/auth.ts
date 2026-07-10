import { type NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

// The dcolar "user" table has exactly three roles:
//   - "owner"  -> Admin. Full super-user access to this dashboard.
//   - "tenant" -> Merchant/branch staff. Restricted, report-viewing access,
//                 scoped to the single tenant they belong to (via user_tenant).
//   - "client" -> Mobile-app end customers. Never allowed to sign in here.
const ALLOWED_ROLES = ['owner', 'tenant'];

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        userId: { label: 'User ID', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.userId || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { userId: credentials.userId },
        });

        if (!user) return null;
        if (user.deleteFlag === 1) return null;
        if (user.isLock) return null;
        if (!ALLOWED_ROLES.includes(user.role)) return null;

        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;

        // "tenant" role accounts are scoped to whichever merchant they're
        // linked to via user_tenant. Attach that tenant_id to the session so
        // every page/action can filter data down to just their shop.
        let tenantId: string | null = null;
        if (user.role === 'tenant') {
          const membership = await prisma.userTenant.findFirst({
            where: { userId: user.userId },
            orderBy: { joinDate: 'asc' },
          });
          tenantId = membership?.tenantId ?? null;
        }

        return {
          id: String(user.id),
          name: user.username,
          userId: user.userId,
          role: user.role,
          tenantId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = (user as any).userId;
        token.role = (user as any).role;
        token.tenantId = (user as any).tenantId ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).userId = token.userId;
        (session.user as any).role = token.role;
        (session.user as any).tenantId = token.tenantId ?? null;
      }
      return session;
    },
  },
};
