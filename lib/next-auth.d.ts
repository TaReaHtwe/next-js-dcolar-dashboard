import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      name?: string | null;
      userId?: string;
      role?: string;
      tenantId?: string | null;
    };
  }
}
