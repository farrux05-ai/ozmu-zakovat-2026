// Lotin → kirill: qatnashchi kirillda o'qishga o'rgangan bo'lsa. Faqat ekrandagi matnga qo'llanadi, ma'lumot o'zgarmaydi.
const J = { "yo'": "йў", "o'": "ў", "g'": "ғ", sh: "ш", ch: "ч", yo: "ё", yu: "ю", ya: "я", ye: "е", a: "а", b: "б", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з", c: "с", w: "в", "'": "ъ" };
const ISTISNO = { yandex: "Яндекс", qr: "QR", csv: "CSV", pdf: "PDF", google: "Google" };

export function kirill(s) {
  return s.replace(/[A-Za-z'‘’ʻʼ]+/g, w0 => {
    const w = w0.replace(/[‘’ʻʼ]/g, "'"), k = w.toLowerCase();
    if (ISTISNO[k]) return ISTISNO[k];
    let r = "", i = 0;
    while (i < k.length) {
      const n = [3, 2, 1].find(x => k.length - i >= x && J[k.slice(i, i + x)]);
      if (!n) { r += w[i++]; continue; }
      let h = J[k.slice(i, i + n)];
      if (k[i] === "e" && (i === 0 || "aeiou".includes(k[i - 1]))) h = "э";
      r += w[i] !== k[i] ? h[0].toUpperCase() + h.slice(1) : h; i += n;
    }
    return r;
  });
}

export function tarjima(el) {
  const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = t.nextNode())) if (!n.parentElement.closest(".lot, script, style, textarea")) { const x = kirill(n.data); if (x !== n.data) n.data = x; }
}
