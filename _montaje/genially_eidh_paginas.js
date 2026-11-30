/* Montaje de una lección de Estándares interamericanos sin fraccionamiento (Diego, 29/11/2026), en su creación por lección.
   Reparto acordado: Genially pone solo el título del documento (con su número) bajo el encabezado de la plantilla; el HTML ocupa el
   escenario (mediación e ilustración dentro). Índice por temas (plan/indice-lecciones.json): inicio, títulos numerados sin
   actividades y cierre; el número del documento solo en el círculo.

   Qué hace, con la creación de la lección abierta en el editor:
   1. Una página nueva por página del HTML (copia de «Molde escena (EI)»): etiqueta «Unidad N · Lección K», título de la página en
      el lugar del «APARTADO», sin título de escena ni ilustración, e iframe de 1152 × 466 en (24, 146) con
      <base>/unidad-0N/leccion-0K/index.html?escena=E. Se nombran «LN.K · P01…» y van antes del «Fin».
   2. Las páginas viejas «LN.K · E01…» se ocultan (no se borran).
   3. Índice: la página «Índice (1 de 2)» pasa a «Índice de la lección», con una tarjeta por entrada a todo el ancho y alto
      disponibles (dos columnas); la «(2 de 2)» se oculta. Cada tarjeta lleva el número del documento en el círculo (▶ inicio,
      ■ cierre) y el título sin el número; su clic va a la página nueva.
   4. La etiqueta «Lección N.K» de la plantilla pasa a «Lección K» en todas las páginas visibles (Jennifer, 24/11/2026).
   No publica: guarda con saveNow. Primero gEidh.aplicar(D, { simular: true }) devuelve la lista de cambios sin tocar nada.

   D = { u, l, base, paginas: [[escena, título]], indice: [[título, escena|null]] } (lo arma el chat central desde
   plan/unidad-0N/registro-mediaciones.json y plan/indice-lecciones.json). */
window.gEidh = (() => {
  const A = () => window.geniallyAPI, S = () => window.rootStore.slidesStore;
  const d = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const texto = async (id) => { try { return (await A().getTextHtml(id)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } };
  // Cambia solo las palabras de un texto y conserva su formato (el primer nodo de texto del HTML).
  const poner = async (id, nuevo) => {
    const h = await A().getTextHtml(id);
    const m = h.match(/^([\s\S]*?<(?:span|p)[^>]*>)([^<]*)([\s\S]*)$/);
    const sinResto = m ? m[1] + esc(nuevo) + m[3].replace(/>[^<]+</g, '><') : '<p>' + esc(nuevo) + '</p>';
    A().updateTextContent(id, sinResto); await d(120);
  };
  const items = async (sid) => (await A().getItems({ slideIds: [sid] })).items;
  // Elementos de cada grupo, leídos de groupsMap (getItems no dice a qué grupo pertenece cada elemento; 30/11/2026).
  const conHijos = (sid, it) => { const gm = S().findSlideById(sid).groupsMap, m = gm && (gm.get ? gm : new Map(Object.entries(gm)));
    for (const x of it) if (x.type === 'group' && m && m.get(x.id)) { const h = m.get(x.id).groupedItemsMap, ids = new Set(h && (h.keys ? [...h.keys()] : Object.keys(h))); x.hijos = it.filter((y) => ids.has(y.id)); }
    return it; };
  const iframe = (url) => `<iframe src="${url}" width="1152" height="466" style="border:0" allowfullscreen allow="fullscreen"></iframe>`;

  async function aplicar(D, o = {}) {
    const sim = !!o.simular, plan = [], P = `L${D.u}.${D.l}`;
    const sl = await A().getSlides();
    const molde = sl.find((s) => s.name === 'Molde escena (EI)'), fin = sl.find((s) => s.name === `${P} · Fin`);
    const viejas = sl.filter((s) => new RegExp(`^${P.replace('.', '\\.')} · E\\d+$`).test(s.name) && !s.isHidden);
    const ix1 = sl.find((s) => /^ · Índice( \(1 de \d+\))?$/.test(s.name.slice(P.length)) && s.name.startsWith(P));
    const ixs = sl.filter((s) => s.name.startsWith(P) && /^ · Índice \(([2-9]) de \d+\)$/.test(s.name.slice(P.length)) && !s.isHidden);
    if (!molde || !fin || !ix1) throw new Error('faltan el molde, el «Fin» o el índice');
    const url = (e) => `${D.base}unidad-0${D.u}/leccion-0${D.l}/index.html?escena=${e}`;
    const nuevas = {};
    // 1. Páginas nuevas
    for (const [e, tit] of D.paginas) {
      const nombre = `${P} · P${String(e).padStart(2, '0')}`;
      plan.push(`crear «${nombre}»: título «${tit}» · iframe ${url(e)}`);
      if (sim) continue;
      const ya = (await A().getSlides()).find((s) => s.name === nombre);
      const sid = ya ? ya.id : A().duplicateSlide(molde.id).id; await d(700);
      if (!ya) { A().setSlideName(sid, nombre); S().findSlideById(sid).data.setHidden(false); }
      nuevas[e] = sid;
      const it = await items(sid);
      for (const x of it.filter((x) => x.type === 'text')) {
        const t = await texto(x.id);
        if (/^ETIQUETA$|^Unidad \d+ · Lección/.test(t)) await poner(x.id, `Unidad ${D.u} · Lección ${D.l}`);
        else if (/^TÍTULO DE LA LECCIÓN$/.test(t)) await poner(x.id, D.leccion);
        else if (x.rect.y > 80 && x.rect.y < 100 && x.rect.x < 40) {   // «APARTADO»: el título de la página
          await poner(x.id, tit); A().updateItemSize(x.id, { width: 1152, height: 56 }); A().updateItemPosition(x.id, { x: 24, y: 84 }); A().updateTextFontFamily(x.id, 'Montserrat-ExtraBold'); A().updateTextFontSize(x.id, 21); await d(60);   // título en la letra gruesa de la plantilla (Diego, 29/11/2026)
        } else if (x.rect.y > 120 && x.rect.y < 300 && x.rect.x < 40) { A().deleteItems([x.id]); await d(300); }   // título de escena
      }
      for (const x of it.filter((x) => x.type === 'image' && x.rect.y > 120 && x.rect.y < 600 && x.rect.x < 400)) { A().deleteItems([x.id]); await d(300); }
      const rc = it.find((x) => x.type === 'rich-content');
      const m = S().findSlideById(sid).unorderedItems.find((x) => x.data && x.data.Id === rc.id);
      m.data.setSource('<div class="card-iframe">' + iframe(url(e)) + '</div>'); m.data.setOriginalUrl(iframe(url(e)));
      A().updateItemSize(rc.id, { width: 1152, height: 466 }); A().updateItemPosition(rc.id, { x: 24, y: 146 }); await d(80);
      A().reorderSlide(sid, fin.id);   // antes del «Fin» (reorderSlide pide el id de la página que va después)
      await d(200);
    }
    // 2. Páginas viejas: ocultas
    plan.push(`ocultar ${viejas.length} páginas viejas: ${viejas.map((s) => s.name).join(', ')}`);
    if (!sim) for (const s of viejas) S().findSlideById(s.id).data.setHidden(true);
    // 3. Índice
    plan.push(`índice: ${D.indice.length} tarjetas (${D.indice.map(([t, e]) => (e == null ? '■' : (t.match(/^(\d+)\./) || ['', e === 1 ? '▶' : '·'])[1]) + ' ' + t.replace(/^\d+\.\s+/, '').slice(0, 30)).join(' | ')})`);
    if (ixs.length) plan.push(`ocultar ${ixs.map((x) => '«' + x.name + '»').join(', ')}`);
    if (!sim) {
      for (const x of ixs) S().findSlideById(x.id).data.setHidden(true);
      A().setSlideName(ix1.id, `${P} · Índice`);
      const it = await items(ix1.id);
      for (const x of it.filter((x) => x.type === 'text' && !(x.parent && x.parent.groupId))) {
        const t = await texto(x.id);
        if (/^Índice de la lección/.test(t)) await poner(x.id, 'Índice de la lección');
        else if (/^Elija /.test(t)) await poner(x.id, 'Elija un tema para ir a su página o avance con las flechas.');
        else if (/^Unidad \d+ · Lección/.test(t)) await poner(x.id, `Unidad ${D.u} · Lección ${D.l}`);
      }
      // getItems no dice a qué grupo pertenece cada elemento: los hijos de una tarjeta vienen justo antes de su grupo, con medidas
      // relativas a él (x < 600, y < 70).
      const tarjetas = async () => conHijos(ix1.id, await items(ix1.id)).filter((x) => x.type === 'group' && x.rect.width > 500 && x.rect.height < 100);
      const grupos = await tarjetas();
      // Faltan tarjetas (lección duplicada de otra con menos temas): se copia la última y se vuelve a leer el índice.
      if (grupos.length && grupos.length < D.indice.length) {
        for (let f = grupos.length; f < D.indice.length; f++) { A().selectSlide(ix1.id); await d(300); A().copyItems([grupos[grupos.length - 1].id]); await d(200); A().pasteItems(); await d(700); }
        grupos.length = 0; grupos.push(...(await tarjetas()));
      }
      grupos.sort((a, b) => a.rect.x - b.rect.x || a.rect.y - b.rect.y);
      const n = D.indice.length, filas = Math.ceil(n / 2), top = 156, alto = 610 - top, sep = 10;
      const h = Math.min(110, Math.floor((alto - sep * (filas - 1)) / filas)), w = 570;
      for (let k = 0; k < grupos.length; k++) {
        const g = grupos[k];
        if (k >= n) { A().deleteItems([g.id]); await d(300); continue; }
        const [tit, e] = D.indice[k], col = k < filas ? 0 : 1, fila = col ? k - filas : k;
        A().updateItemPosition(g.id, { x: col ? 606 : 24, y: top + fila * (h + sep) }); await d(60);
        const hijos = g.hijos;
        const num = tit.match(/^(\d+)\.\s+(.*)$/);
        for (const x of hijos.filter((x) => x.type === 'text')) {
          if (x.rect.width < 60) await poner(x.id, e == null ? '■' : (num ? num[1] : '▶'));
          else await poner(x.id, num ? num[2] : tit);
        }
        try { A().deleteItemInteractivity(g.id, 'goToSlide'); } catch (e3) { /* sin destino */ }
        A().setGoToSlideInteractivity({ itemId: g.id, target: { slideId: e == null ? fin.id : nuevas[e] } }); await d(60);
      }
    }
    // 4. Etiqueta «Lección N.K» → «Lección K» en las páginas visibles que quedan (portadita, Fin)
    plan.push(`etiqueta «Unidad ${D.u} · Lección ${D.l}» en la portadita, el índice y el «Fin»`);
    if (!sim) {
      for (const s of (await A().getSlides()).filter((s) => !s.isHidden && s.name.startsWith(P))) {
        for (const x of (await items(s.id)).filter((x) => x.type === 'text')) {
          if (/^Unidad \d+ · Lección \d+\.\d+$/.test(await texto(x.id))) await poner(x.id, `Unidad ${D.u} · Lección ${D.l}`);
        }
      }
      A().selectSlide((await A().getSlides())[0].id); await d(300);
      try { await A().saveNow(); } catch (e4) { plan.push('guardado: ' + e4.message); }
    }
    window.__gEidh = { fin: true, plan };
    return plan;
  }
  /* Repaso de formato (Diego, 29/11/2026: «en el header quedó en negro el texto de la lección y el título… la hamburguesa no quedó
     bien cuadrada… los títulos no quedaron en verde»): updateTextContent con solo el texto pierde negrita y color. Se escribe el
     HTML de la plantilla: etiqueta y título de la lección en blanco y negrita, título de la página en verde (#036479), textos del
     índice en azul (#07415C) y negrita; el círculo de la hamburguesa en (1104, 14), con destino al índice. */
  async function repasar(D) {
    const H = (lh, rgba, t) => `<p data-line-height-align="${lh}" dir="ltr" style="line-height: ${lh};"><span style="line-height: ${lh};"><strong><span data-text-color-mark="${rgba}" style="color: ${rgba.replace('rgba', 'rgb').replace(/, 1\)$/, ')')};">${esc(t)}</span></strong></span></p>`;
    const P = `L${D.u}.${D.l}`, sl = await A().getSlides(), ix = sl.find((s) => s.name === `${P} · Índice`), tit = Object.fromEntries(D.paginas);
    for (const s of sl.filter((s) => new RegExp(`^${P.replace('.', '\\.')} · P\\d+$`).test(s.name))) {
      const e = +s.name.slice(-2);
      for (const x of await items(s.id)) {
        if (x.type === 'text' && x.rect.y < 60 && x.rect.x > 280 && x.rect.x < 320) A().updateTextContent(x.id, H('1', 'rgba(255, 255, 255, 1)', `Unidad ${D.u} · Lección ${D.l}`));
        else if (x.type === 'text' && x.rect.y < 20 && x.rect.x > 450) { A().updateTextContent(x.id, H('1.2', 'rgba(255, 255, 255, 1)', D.leccion)); A().updateItemPosition(x.id, { x: 508, y: 9 }); A().updateItemSize(x.id, { width: 586, height: 54 }); }
        else if (x.type === 'text' && Math.round(x.rect.y) === 84) A().updateTextContent(x.id, H('1.3', 'rgba(3, 100, 121, 1)', tit[e]));
        else if (x.type === 'svg' && x.rect.x > 1100 && x.rect.width < 70) { A().updateItemPosition(x.id, { x: 1104, y: 14 }); try { A().deleteItemInteractivity(x.id, 'goToSlide'); } catch (z) {} A().setGoToSlideInteractivity({ itemId: x.id, target: { slideId: ix.id } }); }
        await d(80);
      }
    }
    for (const x of (await items(ix.id)).filter((x) => x.type === 'text')) {
      const h = await A().getTextHtml(x.id);
      if (/^Unidad \d+ · Lección/.test(h.replace(/<[^>]+>/g, '').trim())) { A().updateTextContent(x.id, H('1', 'rgba(255, 255, 255, 1)', `Unidad ${D.u} · Lección ${D.l}`)); continue; }
      if (/data-text-color-mark/.test(h)) continue;
      const nh = h.replace(/(<span style="line-height: [\d.]+;">)([^<]*)(<\/span>)/, (m, a, t, c) => a + `<strong><span data-text-color-mark="rgba(7, 65, 92, 1)" style="color: rgb(7, 65, 92);">${t}</span></strong>` + c);
      if (nh !== h) { A().updateTextContent(x.id, nh); await d(100); }
    }
    return (await A().saveNow()).status;
  }
  /* Hamburguesa (Diego, 29/11/2026): el círculo del molde es otro dibujo; se copia el círculo de una página vieja de la lección
     («LN.K · E03», oculta), se pone en (1104, 14) con destino al índice y se borra el del molde. El menú (widget transversal
     «@genially/menu») pasa su segunda entrada a «Lección K» con destino al índice. */
  async function hamburguesa(D) {
    const P = `L${D.u}.${D.l}`, sl = await A().getSlides(), ix = sl.find((s) => s.name === `${P} · Índice`);
    const v = sl.find((s) => s.name === `${P} · E03`) || sl.find((s) => new RegExp(`^${P.replace('.', '\\.')} · E\\d+$`).test(s.name));
    const vs = (await items(v.id)).find((i) => i.type === 'svg' && i.rect.x > 1090 && i.rect.y < 40);
    for (const s of sl.filter((s) => new RegExp(`^${P.replace('.', '\\.')} · P\\d+$`).test(s.name))) {
      const viejo = (await items(s.id)).find((i) => i.type === 'svg' && i.rect.x > 1090 && i.rect.y < 40);
      A().selectSlide(v.id); await d(300); A().copyItems([vs.id]); await d(200); A().selectSlide(s.id); await d(400); A().pasteItems(); await d(600);
      const nuevo = (await items(s.id)).find((i) => i.type === 'svg' && i.rect.x > 1090 && i.rect.y < 40 && (!viejo || i.id !== viejo.id));
      if (!nuevo) continue;
      A().updateItemPosition(nuevo.id, { x: 1104, y: 14 }); try { A().deleteItemInteractivity(nuevo.id, 'goToSlide'); } catch (z) {}
      A().setGoToSlideInteractivity({ itemId: nuevo.id, target: { slideId: ix.id } }); await d(60);
      if (viejo) { A().deleteItems([viejo.id]); await d(500); }
    }
    const w = [...S().transversalItemsOfAllSlides][0];
    if (w && w.data.script) {
      const cfg = JSON.parse(JSON.stringify(w.data.script.config)), k = cfg.menuItems.length - 1;
      cfg.menuItems[k].menuItemName = `Lección ${D.l}`; cfg.menuItems[k].altText = `Ir al índice de la Lección ${D.l}`;
      A().setWidgetConfig(w.data.Id, cfg); await d(300);
      A().setWidgetAction(w.data.Id, `menuItems.${k}.menuItemAction`, { goToSlide: { slideId: ix.id } }); await d(300);
    }
    A().selectSlide(sl[0].id); await d(300);
    return (await A().saveNow()).status;
  }
  /* Encabezado como el de ambiental (Diego, 29/11/2026, con captura de ambiental): la hamburguesa no despliega nada, solo lleva al
     índice; flechas de anterior y siguiente en el encabezado; título de la lección junto a la etiqueta y a dos renglones; sin
     transición entre páginas. Los colores de la plantilla no cambian.
     - El menú de Genially («@genially/menu», transversal) deja de mostrarse en todas las páginas (slidesToDisplay vacío; no se borra).
     - En cada página visible: disco con las tres rayas (48 × 48 en 1111, 20) con destino al índice; flechas blancas de 44 × 44 en
       980 y 1036 (y 24) hacia la página visible anterior y la siguiente (la portada no lleva; el «Fin» no lleva «siguiente»).
     - Título de la lección: 18 px después de la etiqueta, hasta x = 968, en 14 px.
     - Transición de cada página: «74» («Ninguno»; el «0» desliza en horizontal); todo centrado en y = 36 y sin animaciones en el encabezado ni en el título. */
  async function encabezado(D) {
    const sl = await A().getSlides(), ix = sl.find((s) => s.name === `L${D.u}.${D.l} · Índice`), vis = sl.filter((s) => !s.isHidden);
    const w = [...S().transversalItemsOfAllSlides][0];
    if (w && w.data.script) { const c = JSON.parse(JSON.stringify(w.data.script.config)); c.slidesToDisplay.selectedSlides = []; A().setWidgetConfig(w.data.Id, c); await d(300); }
    const ham = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#3c4048"/><rect x="13" y="15" width="22" height="3.2" rx="1.6" fill="#fff"/><rect x="13" y="22.4" width="22" height="3.2" rx="1.6" fill="#fff"/><rect x="13" y="29.8" width="22" height="3.2" rx="1.6" fill="#fff"/></svg>';
    const fl = (dir) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="25" fill="#ffffff"/><path d="${dir < 0 ? 'M29 15 L19 25 L29 35' : 'M21 15 L31 25 L21 35'}" fill="none" stroke="#1f2328" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    for (let k = 0; k < vis.length; k++) {
      const s = vis[k], it = await items(s.id);
      if (!it.some((i) => i.type === 'svg' && Math.round(i.rect.x) === 1111)) {
        const id = await A().createSvg({ slideId: s.id, svg: ham, x: 1111, y: 12, width: 48, height: 48 }); await d(150);
        A().setGoToSlideInteractivity({ itemId: id, target: { slideId: ix.id } }); await d(80);
      }
      if (k > 0 && !it.some((i) => i.type === 'svg' && Math.round(i.rect.x) === 980)) {
        const a = await A().createSvg({ slideId: s.id, svg: fl(-1), x: 980, y: 14, width: 44, height: 44 }); await d(150);
        A().setGoToSlideInteractivity({ itemId: a, target: { slideId: vis[k - 1].id } }); await d(80);
        if (k < vis.length - 1) { const b = await A().createSvg({ slideId: s.id, svg: fl(1), x: 1036, y: 14, width: 44, height: 44 }); await d(150); A().setGoToSlideInteractivity({ itemId: b, target: { slideId: vis[k + 1].id } }); await d(80); }
      }
      const chip = it.find((i) => i.type === 'svg' && Math.round(i.rect.y) === 21 && i.rect.x > 280 && i.rect.x < 300);
      const tit = it.find((i) => i.type === 'text' && i.rect.y < 20 && i.rect.x > 450 && i.rect.x < 520);
      // Medidas del encabezado que Diego dejó a mano en el índice de U1 L1 (29/11/2026): etiqueta 290, 21, 200 × 30 y su texto en
      // 300, 30.5, 186 × 18; nombre del curso en 24, 12, 250 × 52.5; título de la lección en 507.3, 17.1, 460 × 39.7 a 14 px.
      if (chip) { A().updateItemPosition(chip.id, { x: 290, y: 21 }); A().updateItemSize(chip.id, { width: 200, height: 30 }); }
      if (tit) { A().updateItemPosition(tit.id, { x: 507.3, y: 17.1 }); A().updateItemSize(tit.id, { width: 460, height: 39.7 }); A().updateTextFontSize(tit.id, 14); }
      const et = it.find((i) => i.type === 'text' && i.rect.x > 290 && i.rect.x < 310 && i.rect.y > 20 && i.rect.y < 35);
      if (et) { A().updateItemPosition(et.id, { x: 300, y: 30.5 }); A().updateItemSize(et.id, { width: 186, height: 18 }); }
      await d(80);
      S().findSlideById(s.id).data.setTransition('74');   // «Ninguno» en el panel de transiciones (el «0» desliza en horizontal)
      // Todo el encabezado centrado en la franja (y = 36) y sin animaciones de entrada, ni el título de la página (Diego, 29/11/2026).
      for (const x of await items(s.id)) {
        if (x.type === 'svg' && Math.round(x.rect.x) >= 1100 && x.rect.width > 55 && x.rect.width < 70) A().updateItemPosition(x.id, { x: 1104.5, y: 5.5 });
        else if (x.type === 'text' && Math.round(x.rect.x) === 24 && x.rect.y < 20) { A().updateItemSize(x.id, { width: 250, height: 52.5 }); A().updateItemPosition(x.id, { x: 24, y: 12 }); }
      }
      for (const i of S().findSlideById(s.id).unorderedItems) {
        const dd = i.data;
        if (dd && dd.Position && (parseFloat(dd.Position.PositionTop) < 140 || parseFloat(dd.Position.PositionTop) >= 600) && dd.hasAnimations && typeof dd.clearEffects === 'function') dd.clearEffects();   // encabezado, título y pie sin animación
      }
    }
    A().selectSlide(sl[0].id); await d(300);
    return (await A().saveNow()).status;
  }
  /* «Fin de la lección» con encabezado y pie (Diego, 29/11/2026): se copian de la página «LN.K · P04» la franja, la etiqueta, el
     nombre del curso, el título de la lección y el pie; la franja va al fondo, el logo DAE de la portada del Fin (que quedaría bajo
     la franja) queda transparente y la hamburguesa y la flecha al frente. La etiqueta «Unidad N · Lección K» del panel va en blanco. */
  async function fin(D) {
    const P = `L${D.u}.${D.l}`, sl = await A().getSlides(), p = sl.find((s) => s.name === `${P} · P04`), f = sl.find((s) => s.name === `${P} · Fin`);
    const pit = await items(p.id);
    const copiar = pit.filter((x) => { const r = x.rect; return (x.type === 'svg' && r.y === 0 && r.width === 1200) || (r.y < 75 && r.x >= 280 && r.x < 520) || (x.type === 'text' && Math.round(r.x) === 24 && r.y < 20) || r.y >= 615; });
    const antes = new Set((await items(f.id)).map((x) => x.id));
    A().selectSlide(p.id); await d(400); A().copyItems(copiar.map((x) => x.id)); await d(300); A().selectSlide(f.id); await d(500); A().pasteItems(); await d(1200);
    const nuevos = (await items(f.id)).filter((x) => !antes.has(x.id));
    for (const n of nuevos) { const o = copiar.find((c) => c.type === n.type && Math.abs(c.rect.width - n.rect.width) < 1 && Math.abs(c.rect.height - n.rect.height) < 1); if (o) A().updateItemPosition(n.id, { x: o.rect.x, y: o.rect.y }); await d(30); }
    const banda = nuevos.find((x) => x.type === 'svg' && x.rect.width === 1200); if (banda) A().reorderItem(banda.id, 'back');
    const logo = (await items(f.id)).find((x) => x.type === 'image' && Math.round(x.rect.x) === 50 && Math.round(x.rect.y) === 28); if (logo) A().updateItemOpacity(logo.id, 0);
    for (const x of (await items(f.id)).filter((x) => x.type === 'svg' && x.rect.y < 20 && x.rect.x > 970)) A().reorderItem(x.id, 'front');
    const H = (t) => `<p data-line-height-align="1" dir="ltr" style="line-height: 1;"><span style="line-height: 1;"><strong><span data-text-color-mark="rgba(255, 255, 255, 1)" style="color: rgb(255, 255, 255);">${t}</span></strong></span></p>`;
    for (const x of (await items(f.id)).filter((x) => x.type === 'text')) { const h = await A().getTextHtml(x.id); if (/Unidad \d+ · Lección/.test(h) && !/255, 255, 255/.test(h)) A().updateTextContent(x.id, H(`Unidad ${D.u} · Lección ${D.l}`)); }
    return (await A().saveNow()).status;
  }
  /* Título de la lección en el encabezado (Diego, 30/11/2026: «cuando es muy largo algunos se van hasta 6 líneas»): la caja es de
     460 px de ancho (507 → 967, antes de las flechas) y la franja mide 72 px. La letra baja con el largo del título para caber en
     cuatro líneas como mucho (de 14 px a 10,5 px) y la caja queda centrada en la franja (y = 36). */
  function medidaTitulo(t) {
    let mejor = { s: 10.5, h: 56 };
    for (let L = 2; L <= 4; L++) {
      const s = Math.min(14, Math.floor((460 * L) / (0.6 * t.length) * 2) / 2), h = Math.ceil(L * s * 1.25);
      if (h <= 60 && s >= 10.5 && s > (mejor.ok ? mejor.s : 0)) mejor = { s, h, ok: true };
    }
    return mejor;
  }
  async function tituloEncabezado(D) {
    const m = medidaTitulo(D.leccion), y = Math.round((36 - m.h / 2) * 10) / 10;
    for (const s of (await A().getSlides()).filter((s) => !s.isHidden)) {
      for (const x of (await items(s.id)).filter((i) => i.type === 'text' && i.rect.y < 30 && i.rect.x > 500 && i.rect.x < 520)) {
        A().updateTextFontSize(x.id, m.s); A().updateItemSize(x.id, { width: 460, height: m.h }); A().updateItemPosition(x.id, { x: 507.3, y }); await d(60);
      }
    }
    return { letra: m.s, alto: m.h, estado: (await A().saveNow()).status };
  }
  /* Lección nueva duplicada de otra ya montada (Juan, 30/11/2026: U2 L5 de U2 L4, U3 L5–L6 de U3 L4, U4 L4 de U4 L3, U5 L5–L6
     de U5 L4). La copia trae las páginas «LO · …» de la lección de origen: se renombran a «LN.K · …», los textos con el título y
     la etiqueta de la lección de origen pasan a los de la nueva (conservando el formato), las páginas P que sobran se ocultan
     (no se borran) y luego aplicar() reutiliza las P que quedan (título e iframe nuevos) y rehace el índice. Al final, flechas
     y hamburguesa vuelven a apuntar a las páginas visibles. O = { u, l, leccion } de la lección de origen. */
  async function adaptarCopia(D, O) {
    const PO = `L${O.u}.${O.l}`, P = `L${D.u}.${D.l}`, log = [];
    let sl = await A().getSlides();
    for (const s of sl.filter((s) => s.name.startsWith(PO + ' · '))) A().setSlideName(s.id, P + s.name.slice(PO.length));
    await d(500); sl = await A().getSlides();
    const n = D.paginas.length;
    for (const s of sl.filter((s) => new RegExp(`^${P.replace('.', '\\.')} · P(\\d+)$`).test(s.name) && +s.name.slice(-2) > n && !s.isHidden)) { S().findSlideById(s.id).data.setHidden(true); log.push('oculta ' + s.name); }
    const rep = (h) => h.split(esc(O.leccion)).join(esc(D.leccion)).split(O.leccion).join(D.leccion)
      .replace(new RegExp(`Unidad ${O.u} · Lección ${O.l}(?!\\d)`, 'g'), `Unidad ${D.u} · Lección ${D.l}`).replace(new RegExp(`Lección ${O.l}(?![\\d.])`, 'g'), `Lección ${D.l}`);
    for (const s of sl.filter((s) => !s.isHidden || s.name.startsWith('Molde'))) {
      for (const x of (await items(s.id)).filter((x) => x.type === 'text')) {
        const h = await A().getTextHtml(x.id), nh = rep(h);
        if (nh !== h) { A().updateTextContent(x.id, nh); await d(80); }
      }
    }
    const w = [...S().transversalItemsOfAllSlides][0];
    if (w && w.data.script) { const c = JSON.parse(JSON.stringify(w.data.script.config)); for (const m of c.menuItems || []) { if (m.menuItemName === `Lección ${O.l}`) m.menuItemName = `Lección ${D.l}`; if (m.altText) m.altText = m.altText.replace(`Lección ${O.l}`, `Lección ${D.l}`); } A().setWidgetConfig(w.data.Id, c); await d(300); }
    await A().saveNow();
    log.push(...(await aplicar(D, {})));
    await repasar(D); await hamburguesa(D); await encabezado(D);   // el «Fin» de la copia ya trae encabezado y pie
    await flechas(D);
    await tituloEncabezado(D);
    log.push(await portadita(D));
    if (window.__T) log.push('títulos ajenos: ' + (await corregirTitulo(D, window.__T)).join(', '));
    return log;
  }
  /* Flechas y hamburguesa de cada página visible hacia la anterior, la siguiente y el índice (tras ocultar o agregar páginas). */
  async function flechas(D) {
    const vis = (await A().getSlides()).filter((s) => !s.isHidden), ix = vis.find((s) => s.name === `L${D.u}.${D.l} · Índice`);
    for (let k = 0; k < vis.length; k++) {
      for (const x of (await items(vis[k].id)).filter((i) => i.type === 'svg' && i.rect.y < 30)) {
        const xx = Math.round(x.rect.x), dest = xx === 980 ? vis[k - 1] : xx === 1036 ? vis[k + 1] : (xx === 1111 || (xx >= 1100 && x.rect.width < 70)) ? ix : null;
        if (!dest) continue;
        try { A().deleteItemInteractivity(x.id, 'goToSlide'); } catch (z) { /* sin destino */ }
        A().setGoToSlideInteractivity({ itemId: x.id, target: { slideId: dest.id } }); await d(60);
      }
      if (k === vis.length - 1) for (const x of (await items(vis[k].id)).filter((i) => i.type === 'svg' && Math.round(i.rect.x) === 1036 && i.rect.y < 30)) A().deleteItems([x.id]);
    }
    return (await A().saveNow()).status;
  }
  /* Portadita (30/11/2026): los círculos de «En esta lección» (grupos de 40 × 40 en y ≈ 521) llevaban a las páginas viejas «E…»,
     ocultas desde el montaje sin fraccionamiento, y en el SCORM no iban a ningún lado. Queda un círculo por tema del índice (sin
     inicio ni cierre), con el número del documento, destino a su página nueva y su título en el texto emergente. El título de la
     lección (40 px en la plantilla) baja si no cabe en su recuadro (518 × 170). */
  async function portadita(D) {
    const P = `L${D.u}.${D.l}`, sl = await A().getSlides(), por = sl.find((s) => s.name === `${P} · Portadita`);
    const pag = Object.fromEntries(sl.filter((s) => new RegExp(`^${P.replace('.', '\\.')} · P\\d+$`).test(s.name)).map((s) => [+s.name.slice(-2), s.id]));
    const temas = D.indice.slice(1).filter(([, e]) => e != null);
    const leer = async () => conHijos(por.id, await items(por.id)).filter((x) => x.type === 'group' && x.rect.width >= 30 && x.rect.width <= 46 && Math.abs(x.rect.width - x.rect.height) < 2 && x.rect.y > 500 && x.rect.y < 560).sort((a, b) => a.rect.x - b.rect.x);
    let g = await leer();
    if (!g.length) return 'sin círculos';
    while (g.length < temas.length) { const u = g[g.length - 1]; A().selectSlide(por.id); await d(300); A().copyItems([u.id]); await d(200); A().pasteItems(); await d(800);
      const n = (await leer()).find((x) => !g.some((y) => y.id === x.id)); if (!n) break; A().updateItemPosition(n.id, { x: u.rect.x + (g.length > 1 ? g[1].rect.x - g[0].rect.x : 54), y: u.rect.y }); await d(200); g = await leer(); }
    for (let k = 0; k < g.length; k++) {
      if (k >= temas.length) { A().deleteItems([g[k].id]); await d(300); continue; }
      const [tit, e] = temas[k], num = (tit.match(/^(\d+)\./) || [, String(k + 1)])[1];
      for (const t of g[k].hijos.filter((x) => x.type === 'text')) await poner(t.id, num);
      try { A().deleteItemInteractivity(g[k].id, 'goToSlide'); } catch (z) { /* sin destino */ }
      if (pag[e]) A().setGoToSlideInteractivity({ itemId: g[k].id, target: { slideId: pag[e] } });
      try { A().deleteItemInteractivity(g[k].id, 'htmlTooltip'); } catch (z) { /* sin texto */ }
      A().setTooltipInteractivity(g[k].id, `<head></head><body><p><strong>${esc(tit)}</strong></p></body>`, { padding: '14px', backgroundColor: '#FFFFFF', defaultTextColor: '#07415C' }); await d(120);
    }
    for (const x of (await items(por.id)).filter((x) => x.type === 'text' && x.rect.y > 150 && x.rect.y < 260 && x.rect.width > 400)) {
      // Montserrat ExtraBold ocupa ~0,7 em por carácter y el alto útil antes del nombre de la unidad es ~150 px (medido en U3 L5).
      const f = Math.min(40, Math.floor(Math.sqrt((150 * 518) / (0.7 * 1.1 * D.leccion.length))));
      if (D.leccion.length > 90 && f < 40) { A().updateTextFontSize(x.id, f); await d(80); }
    }
    return (await A().saveNow()).status + ` · ${Math.min(g.length, temas.length)} círculos`;
  }
  /* Título de otra lección en la portadita, el índice o el «Fin» (30/11/2026): en las plantillas de U3 L2–L4, U4 L1–L3 y
     U5 L1–L4 venía el de la lección siguiente (el documento confirma los nuestros). En las páginas visibles, todo texto con el
     título de otra lección (T = { 'u.l': título }) pasa al de esta, con su formato. */
  async function corregirTitulo(D, T) {
    const otros = Object.entries(T).filter(([k]) => k !== `${D.u}.${D.l}`).map(([, t]) => t), hechos = [];
    for (const s of (await A().getSlides()).filter((s) => !s.isHidden)) {
      for (const x of (await items(s.id)).filter((x) => x.type === 'text')) {
        const h = await A().getTextHtml(x.id), plano = h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
        const o = otros.find((t) => plano.includes(t.slice(0, 40))); if (!o) continue;
        let nh = h.split(esc(o)).join(esc(D.leccion)).split(o).join(D.leccion);
        if (nh === h) { await poner(x.id, plano.replace(o, D.leccion).trim()); } else A().updateTextContent(x.id, nh);
        hechos.push(s.name); await d(100);
      }
    }
    await A().saveNow(); return hechos;
  }
  /* Nombre del curso en el encabezado del índice (Diego, 30/11/2026: «de la unidad 2 en adelante… en el índice se borra el nombre
     del curso en el header»): si falta, se copia el de una página P de la lección (24, 12, 250 × 52,5). */
  async function nombreIndice(D) {
    const P = `L${D.u}.${D.l}`, sl = await A().getSlides(), ix = sl.find((s) => s.name === `${P} · Índice`), p = sl.find((s) => s.name === `${P} · P03`) || sl.find((s) => s.name === `${P} · P01`);
    const es = async (sid) => { for (const x of (await items(sid)).filter((x) => x.type === 'text' && x.rect.y < 30 && x.rect.x < 60)) if (/Estándares\s*interamericanos/.test(await texto(x.id))) return x; return null; };
    if (await es(ix.id)) return 'ya estaba';
    const o = await es(p.id); if (!o) return 'sin modelo';
    A().selectSlide(p.id); await d(400); A().copyItems([o.id]); await d(300); A().selectSlide(ix.id); await d(500); A().pasteItems(); await d(900);
    const n = await es(ix.id); if (!n) return 'no se pegó';
    A().updateItemPosition(n.id, { x: 24, y: 12 }); A().updateItemSize(n.id, { width: 250, height: 52.5 }); await d(100);
    const it = S().findSlideById(ix.id).unorderedItems.find((i) => i.data && i.data.Id === n.id); if (it && it.data.hasAnimations && it.data.clearEffects) it.data.clearEffects();
    return (await A().saveNow()).status + ' · copiado';
  }
  /* Índice sin «Inicio de la lección» ni «Cierre de la lección» (Diego, 30/11/2026: «De todos los índices de las lecciones debemos
     quitar el botón inicio de la lección y cierre de la lección»): se borran esas dos tarjetas y las demás, que conservan su texto y
     su destino, se reparten de nuevo en las dos columnas (mismo orden: columna izquierda de arriba abajo y luego la derecha). */
  async function indiceSinExtremos(D) {
    const P = `L${D.u}.${D.l}`, ix = (await A().getSlides()).find((s) => s.name === `${P} · Índice`);
    const tarjetas = async () => conHijos(ix.id, await items(ix.id)).filter((x) => x.type === 'group' && x.rect.width > 500 && x.rect.height < 100);
    const nombre = async (g) => { for (const t of (g.hijos || []).filter((x) => x.type === 'text' && x.rect.width >= 60)) return await texto(t.id); return ''; };
    let quitadas = 0;
    for (const g of await tarjetas()) if (/^(Inicio|Cierre) de la lecci[oó]n$/.test(await nombre(g))) { A().deleteItems([g.id]); quitadas++; await d(400); }
    const gs = (await tarjetas()).sort((a, b) => a.rect.x - b.rect.x || a.rect.y - b.rect.y);
    const n = gs.length, filas = Math.ceil(n / 2), top = 156, alto = 610 - top, sep = 10;
    const h = Math.min(110, Math.floor((alto - sep * (filas - 1)) / filas));
    for (let k = 0; k < n; k++) { const col = k < filas ? 0 : 1, fila = col ? k - filas : k; A().updateItemPosition(gs[k].id, { x: col ? 606 : 24, y: top + fila * (h + sep) }); await d(60); }
    return { quitadas, quedan: n, estado: (await A().saveNow()).status };
  }
  return { aplicar, repasar, hamburguesa, encabezado, fin, tituloEncabezado, medidaTitulo, adaptarCopia, flechas, portadita, corregirTitulo, nombreIndice, indiceSinExtremos };
})();
