// Gallery of saved pictures (stored on this iPad only)
const GALLERY = (() => {
  const { h, sfx } = U;
  function screen() {
    const kid = App.kid;
    const grid = h('div', { class: 'gal' });
    const root = h('div', { class: 'screen' },
      h('div', { class: 'topbar' }, U.ib('home', () => App.home()), h('h1', null, kid.name + "'s Gallery")),
      h('div', { class: 'scroll' }, grid));
    async function load() {
      const items = await U.art.list(kid.id);
      grid.innerHTML = '';
      if (!items.length) { grid.replaceWith(grid); grid.append(h('div', { class: 'empty', style: { gridColumn: '1/-1' } }, 'No pictures yet. Finish a color by number, or save a drawing or sticker picture.')); return; }
      for (const it of items) grid.append(h('button', { onclick: () => view(it) }, h('img', { src: it.dataUrl, alt: it.title })));
    }
    function view(it) {
      sfx.tap();
      const v = h('div', { class: 'viewer' },
        h('img', { src: it.dataUrl }),
        h('div', { style: { color: '#fff', fontWeight: 800, fontSize: '22px' } }, it.title + ' · ' + new Date(it.created).toLocaleDateString()),
        h('div', { class: 'acts' },
          h('button', { class: 'pill primary', onclick: () => share(it) }, 'Save to Photos'),
          h('button', { class: 'pill', onclick: async () => {
            const i = await U.dialog('Delete this picture?', null, [{ label: 'Keep it', primary: true }, { label: 'Delete' }]);
            if (i === 1) { await U.art.del(it.id); v.remove(); load(); }
          } }, 'Delete'),
          h('button', { class: 'pill', onclick: () => v.remove() }, 'Close')));
      document.body.append(v);
    }
    async function share(it) {
      try {
        const blob = await (await fetch(it.dataUrl)).blob();
        const file = new File([blob], (it.title || 'picture').replace(/\s+/g, '-') + (blob.type.includes('png') ? '.png' : '.jpg'), { type: blob.type });
        if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
        else { const a = h('a', { href: it.dataUrl, download: file.name }); a.click(); }
      } catch (e) { if (e.name !== 'AbortError') U.toast('Could not share this one'); }
    }
    load();
    return root;
  }
  return { screen };
})();
