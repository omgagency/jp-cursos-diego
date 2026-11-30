window.__tit = null;
(async () => {
  const d = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (let k = 0; k < 40 && !(window.geniallyAPI && window.rootStore); k++) await d(1000);
    await d(3000);
    const B = 'https://omgagency.github.io/jp-cursos-diego/_montaje/';
    eval(await fetch(B + 'genially_eidh_paginas.js?' + Date.now()).then((r) => r.text()));
    const M = await fetch(B + 'montaje-eidh.json?' + Date.now()).then((r) => r.json());
    const t = document.title.match(/UNI (\d+) - LEC (\d+)/);
    const r = await gEidh.tituloEncabezado(M[t[1] + '.' + t[2]]);
    await d(1500);
    const b = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Publicar'); if (b) b.click();
    await d(20000);
    window.__tit = t[0] + ' ' + JSON.stringify(r) + (b ? ' publicado' : ' sin botón');
  } catch (e) { window.__tit = 'ERR ' + e.message; }
})();
