// Pàgines interiors: formulari de contacte cap al CRM i recompte de visites (sense galetes ni dades personals).
(() => {
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const CRM = local ? "http://localhost:8788" : "https://mufi-crm.netlify.app";
  const es = document.documentElement.lang === "es";
  const f = document.getElementById("form");
  if (f) f.onsubmit = async e => {
    e.preventDefault();
    const m = document.getElementById("msg"), b = f.querySelector("button"), d = Object.fromEntries(new FormData(f));
    d.consentiment = f.consentiment.checked;
    b.disabled = true; m.textContent = es ? "Enviando…" : "Enviant…";
    try {
      const r = await fetch(CRM + "/api/publica/contacte", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d, idioma: document.documentElement.lang === "es" ? "es" : "ca" }) });
      if (!r.ok) throw 0;
      f.reset(); m.textContent = es ? "Recibido. Te respondemos pronto." : "Rebut. Et responem aviat.";
    } catch { m.textContent = es ? "No se ha podido enviar. Escríbenos a mufikroba@gmail.com." : "No s'ha pogut enviar. Escriu-nos a mufikroba@gmail.com."; }
    b.disabled = false;
  };
  if (local) return;
  const q = new URLSearchParams(location.search); let referent = "";
  try { referent = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
  const envia = d => navigator.sendBeacon && navigator.sendBeacon(CRM + "/api/publica/visita", JSON.stringify({ pagina: location.pathname, ...d }));
  envia({ entrada: referent !== location.hostname, referent, font: q.get("utm_source") || "", mitja: q.get("utm_medium") || "", mobil: matchMedia("(max-width: 760px)").matches });
  addEventListener("click", e => { const x = e.target.closest("a, button, summary"); const n = x && (x.textContent || "").replace(/\s+/g, " ").trim(); if (n) envia({ clic: n.slice(0, 80) }); }, true);
})();
