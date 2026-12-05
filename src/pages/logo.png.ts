import type { APIRoute } from 'astro';
import { logoPng } from '../lib/og';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await logoPng(512)), { headers: { 'Content-Type': 'image/png' } });
