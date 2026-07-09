import { type NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

// The dcolar "user" table is shared by mobile-app end users (role = "client")
// and merchant/staff accounts (role = "owner" | "tenant"). Only non-client
// roles may sign in to this dashboard. Adjust ALLOWED_ROLES if you want to
// open this up (e.g. to a dedicated "admin" role once you add one).
const ALLOWED_ROLES = ['owner', 'tenant', 'admin'];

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

        return {
          id: String(user.id),
          name: user.username,
          userId: user.userId,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = (user as any).userId;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).userId = token.userId;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
};
