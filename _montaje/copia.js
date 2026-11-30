/* Adapta la copia abierta (U2 L5, U3 L5–L6, U4 L4, U5 L5–L6) desde su lección de origen. window.__c = { paso, err, log } */
window.__c = { paso: 'cargar', err: null };
(async () => {
  const d = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (let k = 0; k < 40 && !(window.geniallyAPI && window.rootStore); k++) await d(1000);
    await d(4000);
    const B = 'https://omgagency.github.io/jp-cursos-diego/_montaje/';
    eval(await fetch(B + 'genially_eidh_paginas.js?' + Date.now()).then((r) => r.text()));
    const M = await fetch(B + 'montaje-eidh.json?' + Date.now()).then((r) => r.json());
    window.__T = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.leccion]));
    const t = document.title.match(/UNI (\d+) - LEC (\d+)/), k = t[1] + '.' + t[2];
    const O = { '2.5': '2.4', '3.5': '3.4', '3.6': '3.4', '4.4': '4.3', '5.5': '5.4', '5.6': '5.4' }[k];
    const yaNueva = (await geniallyAPI.getSlides()).some((s) => s.name.startsWith(`L${k} · `));
    __c.leccion = k; __c.paso = 'adaptar';
    __c.log = yaNueva ? ['ya adaptada'] : await gEidh.adaptarCopia(M[k], { u: +O[0], l: +O[2], leccion: M[O].leccion });
    __c.vis = (await geniallyAPI.getSlides()).filter((s) => !s.isHidden).map((s) => s.name.replace(/^L\d\.\d · /, '')).join(',');
    __c.paso = 'listo';
  } catch (e) { __c.err = __c.paso + ': ' + e.message; }
})();
