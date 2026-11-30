/* Arreglo de una lección ya montada (30/11/2026): título ajeno en portadita/índice/Fin, círculos de la portadita y publicación. */
window.__a = { paso: 'cargar', err: null };
(async () => {
  const d = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (let k = 0; k < 40 && !(window.geniallyAPI && window.rootStore); k++) await d(1000);
    await d(4000);
    const B = 'https://omgagency.github.io/jp-cursos-diego/_montaje/';
    eval(await fetch(B + 'genially_eidh_paginas.js?' + Date.now()).then((r) => r.text()));
    const M = await fetch(B + 'montaje-eidh.json?' + Date.now()).then((r) => r.json());
    const T = Object.fromEntries(Object.entries(M).map(([k, v]) => [k, v.leccion])); window.__T = T;
    const t = document.title.match(/UNI (\d+) - LEC (\d+)/), D = M[t[1] + '.' + t[2]];
    __a.paso = 'titulo'; __a.titulo = await gEidh.corregirTitulo(D, T);
    __a.paso = 'portadita'; __a.portadita = await gEidh.portadita(D);
    __a.paso = 'publicar'; await d(1500);
    const b = [...document.querySelectorAll('button,[role=button]')].find((b) => /^Publicar/.test(b.textContent.trim() || b.getAttribute('aria-label') || '')); if (b) b.click();
    await d(20000); __a.publicado = !!b; __a.paso = 'listo ' + t[0];
  } catch (e) { __a.err = __a.paso + ': ' + e.message; }
})();
