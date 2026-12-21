'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { STATUSES, setStatus, type Status } from '@/lib/db';
import { COOKIE, authed, passwordOk, token } from './auth';

// shortcut: one shared password and no attempt limit; add staff accounts and rate limiting if the team grows or it gets attacked.
export async function login(form: FormData) {
  if (!passwordOk(String(form.get('password') ?? ''))) redirect('/admin?e=1');
  (await cookies()).set(COOKIE, token(), { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/admin', maxAge: 60 * 60 * 24 * 30 });
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: '/admin' });
  redirect('/admin');
}

export async function updateStatus(form: FormData) {
  if (!(await authed())) redirect('/admin');
  const no = Number(form.get('no')), status = String(form.get('status')) as Status;
  if (!Number.isInteger(no) || !STATUSES.includes(status)) return;
  await setStatus(no, status);
  revalidatePath('/admin');
}
