window.__n = { paso: 'cargar' };
(async () => {
  const d = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (let k = 0; k < 40 && !(window.geniallyAPI && window.rootStore); k++) await d(1000);
    await d(4000);
    const B = 'https://omgagency.github.io/jp-cursos-diego/_montaje/';
    eval(await fetch(B + 'genially_eidh_paginas.js?' + Date.now()).then((r) => r.text()));
    const M = await fetch(B + 'montaje-eidh.json?' + Date.now()).then((r) => r.json());
    const t = document.title.match(/UNI (\d+) - LEC (\d+)/), D = M[t[1] + '.' + t[2]];
    __n.r = await gEidh.nombreIndice(D);
    if (/copiado/.test(__n.r)) { await d(1500); const b = [...document.querySelectorAll('button,[role=button]')].find((b) => /^Publicar/.test(b.textContent.trim() || b.getAttribute('aria-label') || '')); if (b) b.click(); await d(15000); __n.pub = !!b; }
    __n.paso = 'listo ' + t[0];
  } catch (e) { __n.err = e.message; }
})();
