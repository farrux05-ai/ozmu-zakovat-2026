// @yemish_uzbot: /start ga ilovani ochadigan inline tugma bilan javob beradi (Cloudflare Worker).
// Token bu yerda KERAK EMAS: javob webhook so'rovining o'zida qaytariladi. Hech narsa saqlanmaydi.
const APP = "https://farrux05-ai.github.io/ozmu-zakovat-2026/mvp/";

export default {
  async fetch(req) {
    if (req.method !== "POST") return new Response("Yemish bot ishlayapti");
    let msg;
    try { msg = (await req.json()).message; } catch { return new Response("ok"); }
    if (!msg || !msg.chat || msg.chat.type !== "private") return new Response("ok");
    return Response.json({
      method: "sendMessage",
      chat_id: msg.chat.id,
      text: "Yemish: restorandan fermaga yem.\n\nKepak xarajatingizni hisoblang va haftalik yem buyurtmasini sinab ko'ring.\n\nBu talabalar loyihasi, namuna: haqiqiy buyurtma va to'lov yo'q.",
      reply_markup: { inline_keyboard: [[{ text: "🌱 Ilovani ochish", web_app: { url: APP } }]] },
    });
  },
};
