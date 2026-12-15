/* Avisos no celular (Bruno, 15/12/2026: "quando fechar o mês … o celular do usuário receba a notificação com os dados
   parciais do net fechado no mês e acuracia de peças").
   O aviso chega vazio (o banco só "cutuca" o celular, sem texto). Aqui o celular busca no banco a última mensagem de
   fechamento, que vem cifrada, e abre com a chave que o app guardou neste aparelho ao ligar os avisos:
   - quem vê o NET em R$ (Espectador, Analista, Mestre) abre a mensagem completa;
   - o Assistente abre só a da acuracidade de peças.
   Nada de senha nem de chave secreta aqui. Este arquivo é público (vai ao lado do index.html). */
const LDM_SW_V = 1;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

function idb(){
  return new Promise((ok, no) => {
    const r = indexedDB.open('ldm_push', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('k');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
}
async function cfgLer(){
  const db = await idb();
  try { return await new Promise((ok, no) => { const q = db.transaction('k').objectStore('k').get('cfg'); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); }
  finally { db.close(); }
}
const b64u8 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
async function abre(kb64, pac){
  const k = await crypto.subtle.importKey('raw', b64u8(kb64), 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name:'AES-GCM', iv: b64u8(pac.iv) }, k, b64u8(pac.ct))));
}
async function mensagem(){
  let t = 'Fechamento do mês', b = 'Toque para ver os números no app.';
  try {
    const c = await cfgLer(); if (!c || !c.url || !c.chave) return { t, b };
    const h = { 'Content-Type':'application/json', apikey: c.chave }; if (/^eyJ/.test(c.chave)) h.Authorization = 'Bearer ' + c.chave;
    const r = await fetch(c.url.replace(/\/+$/, '') + '/rest/v1/rpc/ldm_push_ultima', { method:'POST', headers:h, body:'{}', cache:'no-store' });
    const L = r.ok ? await r.json() : [];
    const de = cat => (Array.isArray(L) ? L : []).find(x => x && x.cat === cat);
    const m = c.kRs && de('rs') ? await abre(c.kRs, JSON.parse(de('rs').dados)) : (c.kAcc && de('acc') ? await abre(c.kAcc, JSON.parse(de('acc').dados)) : null);
    if (m && m.t) { t = String(m.t).slice(0, 80); b = String(m.b || '').slice(0, 240); }
  } catch(e){}
  return { t, b };
}
self.addEventListener('push', e => {
  e.waitUntil(mensagem().then(m => self.registration.showNotification(m.t, {
    body: m.b, icon: 'icone-192.png', badge: 'icone-192.png', tag: 'ldm-fechamento', renotify: true,
    data: { url: self.registration.scope }
  })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(l => {
    for (const c of l) if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
