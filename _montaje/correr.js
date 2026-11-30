/* Cadena de gEidh en la lección abierta (se puede repetir: aplicar reutiliza las páginas P ya creadas). window.__run = { paso, err } */
window.__run = { paso: 'cargar', err: null };
(async () => {
  const R = window.__run, d = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (let k = 0; k < 60 && !(window.geniallyAPI && window.rootStore); k++) await d(1000);
    await d(4000);
    const B = 'https://omgagency.github.io/jp-cursos-diego/_montaje/';
    eval(await fetch(B + 'genially_eidh_paginas.js?' + Date.now()).then((r) => r.text()));
    const M = await fetch(B + 'montaje-eidh.json?' + Date.now()).then((r) => r.json());
    const t = document.title.match(/UNI (\d+) - LEC (\d+)/); const D = M[t[1] + '.' + t[2]]; window.__D = D;
    for (const p of ['aplicar', 'repasar', 'hamburguesa', 'encabezado', 'fin', 'tituloEncabezado']) { R.paso = p; await gEidh[p](D, {}); }
    const sl = await geniallyAPI.getSlides();
    R.vis = sl.filter((s) => !s.isHidden).map((s) => s.name.replace(/^L\d\.\d · /, '')).join(',');
    R.paso = 'guardado';
  } catch (e) { R.err = R.paso + ': ' + e.message; }
})();
