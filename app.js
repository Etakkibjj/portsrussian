(() => {
  'use strict';
  const catalog = window.PORTMASTER_CATALOG;
  if (!catalog || !Array.isArray(catalog.games)) {
    document.body.innerHTML = '<main style="padding:32px;color:white;font-family:system-ui">No se pudo cargar data/games.js. Volvé a descargar el ZIP completo.</main>';
    return;
  }
  const $ = (id) => document.getElementById(id);
  const games = catalog.games;
  const meta = catalog.meta;
  const state = { query: '', category: 'all', status: 'all', sort: 'az', quick: 'all' };
  const grid = $('gameGrid');
  const dialog = $('gameDialog');
  const toast = $('toast');
  let deferredInstallPrompt = null;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const humanSize = (size) => size || 'Tamaño no indicado';
  const allFiles = games.reduce((n,g) => n + (g.archives?.length || 0), 0);
  const availableGames = games.filter(g => g.archives?.length).length;
  const candidateGames = games.filter(g => !g.archives?.length).length;
  $('statTitles').textContent = games.length.toLocaleString('es-AR');
  $('statFiles').textContent = allFiles.toLocaleString('es-AR');
  $('statImages').textContent = meta.thumbnailAttachmentCount.toLocaleString('es-AR');
  $('statCandidates').textContent = candidateGames.toLocaleString('es-AR');
  $('countAll').textContent = games.length;
  $('countDownload').textContent = availableGames;
  $('countCandidate').textContent = candidateGames;
  $('footerSource').textContent = `Fuente: ${meta.channel} · ${meta.handle}`;

  const cats = [...new Set(games.map(g => g.category))].sort((a,b) => a.localeCompare(b,'es'));
  cats.forEach(c => {
    const o = document.createElement('option'); o.value = c; o.textContent = c;
    $('categoryFilter').appendChild(o);
  });

  const firstFile = (g) => g.archives?.[0];
  const sumBytes = (g) => (g.archives || []).reduce((n,a) => n + parseSize(a.size),0);
  function parseSize(s) {
    if (!s) return 0;
    const m = String(s).match(/([\d.]+)\s*(KB|MB|GB)/i);
    if (!m) return 0;
    const n = Number(m[1]);
    return n * ({KB:1024, MB:1024**2, GB:1024**3}[m[2].toUpperCase()] || 1);
  }
  function sizeLabel(g) {
    if (!g.archives?.length) return 'Sin archivo individual';
    if (g.archives.length === 1) return g.archives[0].size;
    const total = sumBytes(g);
    return `${g.archives.length} archivos · ${total >= 1024**3 ? (total/1024**3).toFixed(1)+' GB' : (total/1024**2).toFixed(0)+' MB'}`;
  }
  function statusInfo(g) {
    if (g.archives?.length && g.candidateLinks?.length) return {label:'ARCHIVO + PACK',css:'both'};
    if (g.archives?.length) return {label:'EN TELEGRAM',css:'download'};
    return {label:'CANDIDATO',css:'candidate'};
  }
  function filteredGames() {
    let arr = games.filter(g => {
      const search = state.query.trim().toLocaleLowerCase('es');
      const matchesSearch = !search || `${g.title} ${g.category} ${g.searchText} ${(g.notes||[]).join(' ')}`.toLocaleLowerCase('es').includes(search);
      const matchesCategory = state.category === 'all' || g.category === state.category;
      const status = state.quick !== 'all' ? state.quick : state.status;
      const matchesStatus = status === 'all' || (status === 'download' && g.archives?.length) || (status === 'candidate' && !g.archives?.length) || (status === 'both' && g.archives?.length && g.candidateLinks?.length);
      return matchesSearch && matchesCategory && matchesStatus;
    });
    arr.sort((a,b) => {
      if (state.sort === 'za') return b.title.localeCompare(a.title,'es',{sensitivity:'base'});
      if (state.sort === 'size-desc') return sumBytes(b)-sumBytes(a) || a.title.localeCompare(b.title,'es');
      if (state.sort === 'size-asc') return sumBytes(a)-sumBytes(b) || a.title.localeCompare(b.title,'es');
      return a.title.localeCompare(b.title,'es',{sensitivity:'base'});
    });
    return arr;
  }
  function card(g) {
    const st = statusInfo(g);
    const cover = esc(g.cover);
    const ram = g.ramNote ? `<span class="ram-tag">${esc(g.ramNote)}</span>` : '';
    const note = g.notes?.[0] || (g.archives?.length ? (g.archives.length > 1 ? 'Varias compilaciones disponibles en Telegram.' : 'Archivo individual publicado en el canal.') : 'Referencia incluida en uno de los packs de pruebas.');
    const mainButton = g.archives?.length
      ? `<button class="primary-action" type="button" data-action="download" data-id="${esc(g.id)}">Descargar ↗</button>`
      : `<button class="primary-action" type="button" data-action="candidate" data-id="${esc(g.id)}">Ver referencia ↗</button>`;
    const imageButton = g.telegramImageUrl
      ? `<button class="secondary-action" type="button" data-action="image" data-id="${esc(g.id)}">PNG original</button>`
      : `<button class="secondary-action" type="button" data-action="details" data-id="${esc(g.id)}">Detalles</button>`;
    return `<article class="game-card">
      <div class="cover-wrap" data-action="details" data-id="${esc(g.id)}" tabindex="0" role="button" aria-label="Ver ficha de ${esc(g.title)}">
        <img loading="lazy" src="${cover}" alt="Miniatura de catálogo de ${esc(g.title)}">
        <div class="cover-overlay"></div><span class="status-tag ${st.css}">${st.label}</span>${ram}
      </div>
      <div class="card-body"><div class="card-topline"><span class="category-label">${esc(g.category)}</span><span class="file-size">${esc(sizeLabel(g))}</span></div>
        <h3 class="game-title">${esc(g.title)}</h3><div class="card-note">${esc(note)}</div>
        <div class="card-actions">${mainButton}${imageButton}</div>
      </div>
    </article>`;
  }
  function render() {
    const arr = filteredGames();
    $('resultCount').textContent = arr.length.toLocaleString('es-AR');
    grid.innerHTML = arr.map(card).join('');
    $('emptyState').hidden = arr.length !== 0;
    grid.hidden = arr.length === 0;
  }
  function openLink(url) {
    if (!url) return;
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  function openDetails(id) {
    const g = games.find(x => x.id === id); if (!g) return;
    const st = statusInfo(g);
    let files = '';
    if (g.archives?.length) {
      files = `<div class="detail-section"><h3>Archivos disponibles en Telegram · ${g.archives.length}</h3>${g.archives.map((a,i)=>`<div class="file-row"><div class="file-info"><span class="file-name">${esc(a.filename)}</span><span class="file-size-detail">${esc(a.size)} · ${esc(a.format)}</span></div><a class="file-link" href="${esc(a.telegramUrl)}" target="_blank" rel="noopener noreferrer">ABRIR ARCHIVO ↗</a></div>`).join('')}</div>`;
    } else {
      files = `<div class="detail-note">Este título aparece en el listado de un pack, pero el texto de origen no incluye un archivo ZIP/7Z/RAR individual. La referencia externa no garantiza que el port esté listo para descargar.</div>`;
    }
    let candidates = '';
    if (g.candidateLinks?.length) candidates = `<div class="detail-section"><h3>Referencia del pack (listado, no descarga individual)</h3>${g.candidateLinks.map(c=>`<div class="candidate-row"><span>${esc(c.pack)}</span><span class="candidate-links">${c.telegramPackUrl ? `<a href="${esc(c.telegramPackUrl)}" target="_blank" rel="noopener noreferrer">Post Telegram ↗</a>` : ''}<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Página del juego ↗</a></span></div>`).join('')}</div>`;
    let notes = '';
    if (g.notes?.length) notes = `<div class="detail-section"><h3>Notas de la publicación</h3>${g.notes.map(n=>`<div class="detail-note">${esc(n)}</div>`).join('')}</div>`;
    let imageBtn = g.telegramImageUrl ? `<a href="${esc(g.telegramImageUrl)}" target="_blank" rel="noopener noreferrer">Ver PNG original en Telegram ↗</a>` : '';
    $('dialogContent').innerHTML = `<div class="detail-layout"><div><img class="detail-cover" src="${esc(g.cover)}" alt="Miniatura de catálogo"><div class="detail-bottom">${imageBtn}<a href="${esc(meta.channelUrl)}" target="_blank" rel="noopener noreferrer">Abrir canal ↗</a></div></div><div class="detail-main"><h2>${esc(g.title)}</h2><div class="detail-meta"><span class="meta-pill">${esc(g.category)}</span><span class="meta-pill">${st.label}</span><span class="meta-pill">${esc(sizeLabel(g))}</span></div>${files}${candidates}${notes}<div class="detail-note">Compatibilidad con RG35XX H / H700: no verificada por esta ficha. Confirmá arquitectura, dependencias, RAM y controles antes de instalar.</div></div></div>`;
    if (!dialog.open) dialog.showModal();
  }
  function handleAction(el) {
    const id=el.dataset.id, g=games.find(x=>x.id===id); if(!g)return;
    const action=el.dataset.action;
    if(action==='details') openDetails(id);
    if(action==='download' && g.archives?.length) openDetails(id);
    if(action==='candidate' && g.candidateLinks?.length) openDetails(id);
    if(action==='image' && g.telegramImageUrl) openLink(g.telegramImageUrl);
  }
  grid.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el)handleAction(el);});
  grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.cover-wrap')){e.preventDefault();handleAction(e.target);}});
  $('searchInput').addEventListener('input',e=>{state.query=e.target.value;render();});
  $('categoryFilter').addEventListener('change',e=>{state.category=e.target.value;render();});
  $('statusFilter').addEventListener('change',e=>{state.status=e.target.value;state.quick='all';document.querySelectorAll('.quick-chip').forEach(b=>b.classList.toggle('active',b.dataset.quick==='all'));render();});
  $('sortSelect').addEventListener('change',e=>{state.sort=e.target.value;render();});
  document.querySelectorAll('.quick-chip').forEach(b=>b.addEventListener('click',()=>{
    state.quick=b.dataset.quick;state.status='all';$('statusFilter').value='all';
    document.querySelectorAll('.quick-chip').forEach(x=>x.classList.toggle('active',x===b));render();
  }));
  function clearFilters(){state.query='';state.category='all';state.status='all';state.quick='all';state.sort='az';$('searchInput').value='';$('categoryFilter').value='all';$('statusFilter').value='all';$('sortSelect').value='az';document.querySelectorAll('.quick-chip').forEach(b=>b.classList.toggle('active',b.dataset.quick==='all'));render();}
  $('clearFilters').addEventListener('click',clearFilters);$('emptyClear').addEventListener('click',clearFilters);
  $('closeDialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('searchInput').focus();}});
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstallPrompt=e;$('installBtn').hidden=false;});
  $('installBtn').addEventListener('click',async()=>{if(!deferredInstallPrompt){showToast('Publicá la app en GitHub Pages y abrila con Edge o Chrome para instalar.');return;}deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$('installBtn').hidden=true;});
  let toastTimer;
  function showToast(s){toast.textContent=s;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2600);}
  if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  render();
})();
