// Umumiy server manzili. Kompyuterda yoki uy tarmog'ida (localhost, 192.168.x.x) shu saytning /api si ishlatiladi (server/lokal.mjs).
// Internetda (Vercel va b.) Supabase Edge Function "yemish" ishlatiladi.
// Bu yerga maxfiy kalit YOZILMAYDI: kirish har qatnashchining shaxsiy kodi bilan.
const LOKAL = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(location.hostname);
export const SERVER = LOKAL ? "" : "https://mlwjuhrnkhhhuwutdpxc.supabase.co/functions/v1/yemish";
