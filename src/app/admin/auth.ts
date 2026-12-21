import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const COOKIE = 'venus-admin';
const pw = () => process.env.ADMIN_PASSWORD ?? '';
const sha = (s: string) => createHash('sha256').update(s).digest();

/** Cookie value for a signed-in browser; changing ADMIN_PASSWORD signs every browser out. */
export const token = () => createHmac('sha256', pw()).update('venus-admin-v1').digest('hex');
export const passwordOk = (input: string) => !!pw() && timingSafeEqual(sha(input), sha(pw()));

export async function authed() {
  const c = (await cookies()).get(COOKIE)?.value;
  return !!pw() && !!c && timingSafeEqual(sha(c), sha(token()));
}
