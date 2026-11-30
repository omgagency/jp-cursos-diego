/* Corre la cadena completa de gEidh en la lección abierta y publica. window.__run = { paso, err, log } */
window.__run = { paso: 'cargar', err: null, log: [] };
(async () => {
  const R = window.__run, d = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    for (let k = 0; k < 60 && !(window.geniallyAPI && window.rootStore); k++) await d(1000);
    await d(3000);
    const B = 'https://omgagency.github.io/jp-cursos-diego/_montaje/';
    eval(await fetch(B + 'genially_eidh_paginas.js?' + Date.now()).then((r) => r.text()));
    const M = await fetch(B + 'montaje-eidh.json?' + Date.now()).then((r) => r.json());
    const t = document.title.match(/UNI (\d+) - LEC (\d+)/); const D = M[t[1] + '.' + t[2]]; window.__D = D;
    const ya = (await geniallyAPI.getSlides()).some((s) => / · P\d+$/.test(s.name));
    if (ya) throw new Error('ya tiene páginas P: revisar a mano');
    for (const p of ['aplicar', 'repasar', 'hamburguesa', 'encabezado', 'fin']) { R.paso = p; R.log.push(p + ': ' + JSON.stringify(await gEidh[p](D, {})).slice(0, 200)); }
    R.paso = 'publicar'; await d(2000);
    [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Publicar').click();
    for (let k = 0; k < 90; k++) { await d(1000); if ([...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Publicar' ) === false || /publicad/i.test(document.body.innerText)) break; }
    R.paso = 'listo';
    R.vis = (await geniallyAPI.getSlides()).filter((s) => !s.isHidden).map((s) => s.name).join(' | ');
  } catch (e) { R.err = R.paso + ': ' + e.message; }
})();
