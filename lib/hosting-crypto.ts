export const LIVE_ORIGIN = 'https://operators-playbook.vercel.app';
export const SITE_ORIGIN = 'https://operators-playbook.tbhjustjj.chatgpt.site';
export function randomToken() { return base64url(crypto.getRandomValues(new Uint8Array(32))); }
function base64url(bytes: Uint8Array) { return btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
export async function digest(value: string) { return base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))); }
export async function equalSecret(a: string, b: string) { if (!a || !b) return false; const [x,y] = await Promise.all([digest(a),digest(b)]); let diff=0; for(let i=0;i<x.length;i++) diff |= x.charCodeAt(i)^y.charCodeAt(i); return diff===0; }
export function safeReturn(value: string | null) { try { const u=new URL(value||'/?workspace=1#today',LIVE_ORIGIN); return u.origin===LIVE_ORIGIN&&!/^\/(signin-with-chatgpt|signout-with-chatgpt|api\/)/.test(u.pathname) ? u.pathname+u.search+u.hash : '/'; } catch { return '/'; } }
