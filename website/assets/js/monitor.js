/* Monitor page: live vehicle map */
document.addEventListener('DOMContentLoaded', () => {
  const R = MW.seeded(7);
  const AREAS = [
    ['Amuntai', -2.42, 115.25], ['Area Bekasi', -6.24, 106.99], ['Area Bogor', -6.6, 106.8],
    ['Area Jakarta', -6.2, 106.84], ['Area Medan', 3.59, 98.67], ['Area Purwakarta', -6.55, 107.44],
    ['Area Semarang', -6.99, 110.42], ['Area Serang', -6.12, 106.15], ['Area Surabaya', -7.26, 112.75],
    ['Area Balikpapan', -1.24, 116.85],
  ];
  const ACT = ['moving', 'idling', 'parking', 'offline'];
  const prefix = ['B', 'D', 'BK', 'KT', 'H', 'L'];
  const tag = ['TER', 'SEK', 'PGASOL', 'GAGAS', 'AFM'];

  let devices = [];
  AREAS.forEach(([name, lat, lng]) => {
    const n = 1 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) {
      const act = ACT[Math.floor(R() * 4)];
      devices.push({
        id: devices.length,
        plate: `${prefix[Math.floor(R() * prefix.length)]}${1000 + Math.floor(R() * 8999)}${'PXZ'[Math.floor(R() * 3)]}${'ACX'[Math.floor(R() * 3)]}`,
        tag: tag[Math.floor(R() * tag.length)], group: name, act,
        online: act !== 'offline',
        lat: lat + (R() - .5) * .3, lng: lng + (R() - .5) * .3,
        ago: Math.floor(R() * 12) + 'h', time: `2026-11-${18 + Math.floor(R() * 7)} ${MW.pad(Math.floor(R() * 24))}:${MW.pad(Math.floor(R() * 60))}:51`,
        hidden: false,
      });
    }
  });

  // Map
  const map = L.map('map', { zoomControl: true }).setView([-2.5, 110], 5);
  map.zoomControl.setPosition('bottomright');
  const layers = {
    map: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }),
    sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Tiles &copy; Esri' }),
  };
  layers.map.addTo(map);
  document.querySelectorAll('.map-type button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.map-type button').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    Object.values(layers).forEach(l => map.removeLayer(l));
    layers[b.dataset.type].addTo(map);
  }));

  const markerLayer = L.layerGroup().addTo(map);
  const markers = {};
  let showLabels = true;
  const color = { moving: '#22c55e', idling: '#f59e0b', parking: '#ef4444', offline: '#8b929c' };

  function icon(d) {
    return L.divIcon({
      className: '', iconSize: [0, 0],
      html: `<div style="transform:translate(-50%,-100%);text-align:center">
        ${showLabels ? `<div class="veh-label ${d.act}">${d.tag} ${d.plate}</div>` : ''}
        <i class="bi bi-car-front-fill" style="font-size:20px;color:${color[d.act]};text-shadow:0 0 2px #fff"></i></div>`
    });
  }

  // Filters
  const f = { status: '', act: '', q: '', chip: '' };
  let sortAsc = true;
  const visible = d => !d.hidden &&
    (!f.status || (f.status === 'online') === d.online) &&
    (!f.chip || (f.chip === 'online') === d.online) &&
    (!f.act || f.act === d.act) &&
    (!f.q || (d.plate + d.tag).toLowerCase().includes(f.q));

  const openGroups = new Set(['Amuntai']);

  function render() {
    const list = devices.filter(visible);
    document.getElementById('cAll').textContent = devices.length;
    document.getElementById('cOn').textContent = devices.filter(d => d.online).length;
    document.getElementById('cOff').textContent = devices.filter(d => !d.online).length;
    document.getElementById('shown').textContent = list.length;

    // sidebar groups
    const groups = [...new Set(devices.map(d => d.group))].sort((a, b) => sortAsc ? a.localeCompare(b) : b.localeCompare(a));
    document.getElementById('groups').innerHTML = groups.map(g => {
      const items = list.filter(d => d.group === g);
      const all = devices.filter(d => d.group === g);
      const allHidden = all.every(d => d.hidden);
      return `<div class="group-item ${openGroups.has(g) ? 'open' : ''}" data-group="${g}">
        <div class="group-head"><i class="bi bi-chevron-right"></i><span class="flex-grow-1">${g} (${items.length})</span>
          <i class="bi ${allHidden ? 'bi-eye-slash' : 'bi-eye'} text-secondary" data-hide-group="${g}" title="Sembunyikan grup"></i></div>
        <div class="group-body">${all.map(d => `
          <div class="dev-row" data-dev="${d.id}" style="${visible(d) || d.hidden ? '' : 'display:none'}">
            <span class="dev-ic st-${d.act}"><i class="bi bi-car-front-fill"></i></span>
            <div class="flex-grow-1 text-truncate ${d.hidden ? 'text-muted' : ''}"><div class="text-truncate">${d.plate} | ${d.tag} | ${d.group}</div><div class="mw-small">${d.time}</div></div>
            <span class="mw-small">${d.ago}</span>
            <i class="bi ${d.hidden ? 'bi-eye-slash' : 'bi-eye'} text-secondary" data-hide="${d.id}"></i>
          </div>`).join('')}</div></div>`;
    }).join('');

    // markers
    markerLayer.clearLayers();
    list.forEach(d => {
      const m = L.marker([d.lat, d.lng], { icon: icon(d) })
        .bindPopup(`<b>${d.plate}</b><br>${d.tag} | ${d.group}<br>Status: <span style="color:${color[d.act]};font-weight:600">${d.act.toUpperCase()}</span><br><small>${d.time}</small>`);
      markers[d.id] = m; markerLayer.addLayer(m);
    });
  }

  document.getElementById('groups').addEventListener('click', e => {
    const hg = e.target.closest('[data-hide-group]');
    if (hg) {
      const g = hg.dataset.hideGroup, all = devices.filter(d => d.group === g);
      const hide = !all.every(d => d.hidden);
      all.forEach(d => d.hidden = hide); render(); return;
    }
    const hd = e.target.closest('[data-hide]');
    if (hd) { const d = devices[+hd.dataset.hide]; d.hidden = !d.hidden; render(); return; }
    const row = e.target.closest('[data-dev]');
    if (row) {
      const d = devices[+row.dataset.dev];
      if (d.hidden) return MW.toast('Device sedang disembunyikan', 'secondary');
      map.flyTo([d.lat, d.lng], 12); setTimeout(() => markers[d.id]?.openPopup(), 800); return;
    }
    const head = e.target.closest('.group-head');
    if (head) {
      const g = head.parentElement.dataset.group;
      openGroups.has(g) ? openGroups.delete(g) : openGroups.add(g);
      head.parentElement.classList.toggle('open');
    }
  });

  document.getElementById('fStatus').addEventListener('change', e => { f.status = e.target.value; render(); });
  document.getElementById('fActivity').addEventListener('change', e => { f.act = e.target.value; render(); });
  document.getElementById('fSearch').addEventListener('input', e => { f.q = e.target.value.trim().toLowerCase(); if (f.q) devices.forEach(d => openGroups.add(d.group)); render(); });
  document.getElementById('chips').addEventListener('click', e => {
    const c = e.target.closest('[data-chip]'); if (!c) return;
    document.querySelectorAll('[data-chip]').forEach(x => x.classList.remove('active'));
    c.classList.add('active'); f.chip = c.dataset.chip; render();
  });
  document.getElementById('btnShowAll').addEventListener('click', () => { devices.forEach(d => d.hidden = false); render(); });
  document.getElementById('btnSort').addEventListener('click', () => { sortAsc = !sortAsc; render(); });
  document.getElementById('btnFit').addEventListener('click', () => {
    const list = devices.filter(visible);
    if (list.length) map.fitBounds(L.latLngBounds(list.map(d => [d.lat, d.lng])), { padding: [40, 40] });
  });
  document.getElementById('btnLabels').addEventListener('click', () => { showLabels = !showLabels; render(); });

  // Live refresh: moving vehicles drift every 12s
  let cd = 12;
  function refresh(manual) {
    devices.forEach(d => { if (d.act === 'moving') { d.lat += (Math.random() - .5) * .05; d.lng += (Math.random() - .5) * .05; } });
    cd = 12; render();
    if (manual) MW.toast('Posisi kendaraan diperbarui', 'success');
  }
  document.getElementById('btnRefresh').addEventListener('click', () => refresh(true));
  const timer = setInterval(() => {
    if (!document.getElementById('modeLive').checked) return;
    cd--; document.getElementById('countdown').textContent = cd;
    if (cd <= 0) refresh(false);
  }, 1000);

  // Live / History toggle
  const hDev = document.getElementById('hDevice');
  hDev.innerHTML = devices.map(d => `<option value="${d.id}">${d.plate} (${d.group})</option>`).join('');
  document.getElementById('hDate').valueAsDate = new Date();
  let trail;
  document.querySelectorAll('[name=mode]').forEach(r => r.addEventListener('change', () => {
    const live = document.getElementById('modeLive').checked;
    document.getElementById('liveFilters').classList.toggle('d-none', !live);
    document.getElementById('historyFilters').classList.toggle('d-none', live);
    if (live && trail) { map.removeLayer(trail); trail = null; }
  }));
  document.getElementById('btnPlay').addEventListener('click', () => {
    const d = devices[+hDev.value];
    if (trail) map.removeLayer(trail);
    const pts = [[d.lat, d.lng]];
    for (let i = 0; i < 25; i++) { const p = pts[pts.length - 1]; pts.push([p[0] + (Math.random() - .45) * .02, p[1] + (Math.random() - .4) * .02]); }
    trail = L.layerGroup().addTo(map);
    const line = L.polyline([], { color: '#155a96', weight: 4 }).addTo(trail);
    const car = L.circleMarker(pts[0], { radius: 7, color: '#fff', fillColor: '#22c55e', fillOpacity: 1, weight: 2 }).addTo(trail);
    map.fitBounds(L.latLngBounds(pts), { padding: [60, 60] });
    let i = 0;
    const t = setInterval(() => { if (i >= pts.length) return clearInterval(t); line.addLatLng(pts[i]); car.setLatLng(pts[i]); i++; }, 150);
    MW.toast(`Playback ${d.plate}`, 'primary');
  });

  render();
});
