import NextAuthModule from 'next-auth/next';
import { authOptions } from '@/lib/auth';

function resolveFn(mod: unknown) {
  let cur: unknown = mod;
  for (let i = 0; i < 3; i++) {
    if (typeof cur === 'function') return cur as (opts: typeof authOptions) => any;
    if (cur && typeof cur === 'object' && 'default' in cur) {
      cur = (cur as { default: unknown }).default;
    } else {
      break;
    }
  }
  return cur as (opts: typeof authOptions) => any;
}

const NextAuth = resolveFn(NextAuthModule);
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

