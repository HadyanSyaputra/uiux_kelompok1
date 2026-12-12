/* Route Plan list + detail modal */
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const R = MW.seeded(15);

  // [device, group, route name, code, window, coords of stops]
  const BASE = [
    ['Bekasi 2&3 (B 9382 FXU)', 'Default group', 'RUTE 15 BEKASI - SPP JAT 3', 'BKS - JAT - BKS', '21:00 - 17 April 2026, 00:00'],
    ['Flora 3 - (D 8474 EM)', 'Default group', 'RUTE 8 FLORA - SPP JAT 3', 'FLO - JAT - FLO', '21:00 - 17 April 2026, 00:00'],
    ['Tangerang 3 (B 9431 FXT)', 'Default group', 'RUTE 11 TANGERANG - SPP JAT 3', 'TGR - JAT TGR', '20:30 - 17 April 2026, 00:00'],
    ['PDG - RKS 1 (G 8399 FX)', 'Default group', 'RUTE 21 SERANG - RANGKASBITUNG 2', 'SRG - PDG - RKB - PDG - SRG', '15:30 - 16 April 2026, 21:45'],
    ['Yk - Banjarnegara 2 (D 8779 EX)', 'Default group', 'RUTE 3 BANJARNEGARA 2', 'YGK - MGL - TMG - WNB - BJN - WNB - TMG - MGL - YGK', '11:00 - 17 April 2026, 00:00'],
    ['Bandung - Sukabumi 2 (D 8643 FI)', 'SEKUNDER', 'RUTE 1 SPP Bandung-Cianjur-Sukabumi 2', 'BDG - CJR - SKB - CJR - BDG', '11:00 - 16 April 2026, 23:45'],
    ['Bandung - Sumedang (H 8015 AG)', 'SEKUNDER', 'RUTE 5 SPP Bandung-Sumedang', 'BDG - SMD - TJK - BDU - CGA - PSH - TMO - UJY - SMD - TJS - BDG', '10:00 - 16 April 2026, 22:00'],
    ['Cirebon - Indramayu (B 9929 PCL)', 'SEKUNDER', 'RUTE 9 Cirebon-Indramayu', 'CRB - IDM - CRB', '08:00 - 16 April 2026, 22:30'],
    ['Cirebon - Kuningan (D 8229 EG)', 'SEKUNDER', 'RUTE 10 Cirebon-Kuningan', 'CRB - KNG - CRB', '08:00 - 16 April 2026, 22:30'],
    ['Cirebon - Banjar (D 8233 EG)', 'SEKUNDER', 'RUTE 8 Cirebon-Tasikmalaya-Ciamis-Banjar', 'CRB - KNG - TSK - CMS - BJR - CMS - TSK - CRB', '07:30 - 17 April 2026, 00:00'],
  ];
  const data = [];
  for (let i = 0; i < 500; i++) {
    const b = BASE[i % BASE.length];
    const day = 16 - Math.floor(i / BASE.length) % 15;
    const stops = b[3].split(' - ').length + 1;
    const dots = [...Array(stops)].map(() => { const x = R(); return x < .25 ? 'ok' : x < .4 ? 'late' : ''; });
    data.push({ id: i, device: b[0], group: b[1], route: b[2], code: b[3], date: `2026-04-${MW.pad(day)}`,
      window: `${day} April 2026, ${b[4]}`, dots, status: 'ongoing', reasons: [] });
  }
  $('fRoute').innerHTML += [...new Set(BASE.map(b => b[2]))].map(r => `<option>${r}</option>`).join('');

  const row = d => `<tr>
    <td>${d.device}</td><td>${d.group}</td><td style="width:60px">${d.date}</td>
    <td>${d.route}<div>${d.code}</div><div class="sub">${d.window}</div></td>
    <td><div class="trip-dots">${d.dots.map(c => `<span class="${c}"></span>`).join('<i></i>')}</div></td>
    <td><span class="badge badge-ongoing">${d.status}</span>${d.reasons.length ? ` <i class="bi bi-chat-left-text text-primary" title="${d.reasons.length} reason"></i>` : ''}</td>
    <td class="text-center"><button class="btn btn-link p-0" data-detail="${d.id}" title="Detail route" aria-label="Detail route"><i class="bi bi-sign-turn-right fs-5"></i></button></td></tr>`;

  const filter = d => {
    const q = $('fDevice').value.trim().toLowerCase();
    return (!q || d.device.toLowerCase().includes(q)) && (!$('fGroup').value || d.group === $('fGroup').value) &&
      (!$('fRoute').value || d.route === $('fRoute').value) &&
      (!$('fDate1').value || d.date >= $('fDate1').value) && (!$('fDate2').value || d.date <= $('fDate2').value);
  };
  const tbl = MW.table({ tbody: $('tbody'), pager: $('pager'), info: $('info'), sizeInput: $('pageSize'), data, row, filter });
  ['fGroup', 'fRoute', 'fDate1', 'fDate2'].forEach(id => $(id).addEventListener('change', tbl.reset));
  $('fDevice').addEventListener('input', tbl.reset);
  $('filterForm').addEventListener('submit', e => { e.preventDefault(); tbl.reset(); });
  $('btnExport').addEventListener('click', () => MW.exportCSV('route-plan.csv', ['Device', 'Group', 'Date', 'Route', 'Code', 'Window', 'Status'],
    tbl.rows().map(d => [d.device, d.group, d.date, d.route, d.code, d.window, d.status])));

  // ---------- Detail modal ----------
  const modalEl = $('detailModal');
  const modal = new bootstrap.Modal(modalEl);
  let map, routeLayer, current;
  const STOPS = [
    { name: 'KCU Bekasi', dir: 'OUT', day: 0, time: '21:00', addr: 'Jl. Lap Serbaguna No.7, Kota Bekasi, Jawa Barat', ll: [-6.2349, 106.9896], act: '19:57', note: 'early-time' },
    { name: 'SPP Jakarta Timur 1', dir: 'IN', day: 0, time: '22:00', addr: 'Jl. Pemuda No.79 20, RT.3/RW.6, Jati, Kec. Pulo Gadung, Kota Jakarta Timur, DKI Jakarta', ll: [-6.1946, 106.8885], act: '21:11', note: 'early-time', late: true },
    { name: 'SPP Jakarta Timur 1', dir: 'OUT', day: 0, time: '23:00', addr: 'Jl. Pemuda No.79 20, RT.3/RW.6, Jati, Kec. Pulo Gadung, Kota Jakarta Timur, DKI Jakarta', ll: [-6.1946, 106.8885] },
    { name: 'KCU Bekasi', dir: 'IN', day: 1, time: '00:00', addr: 'Jl. Lap Serbaguna No.7, Kota Bekasi, Jawa Barat', ll: [-6.2349, 106.9896], late: true },
  ];

  function openDetail(id) {
    current = data[id];
    const d = current;
    $('dTitle').textContent = d.route; $('dCode').textContent = d.code;
    $('dDevice').textContent = d.device; $('dGroup').textContent = d.group;
    $('dStart').textContent = d.date; $('dFinish').textContent = `2026-04-${MW.pad(+d.date.slice(-2) + 1)}`;
    $('timeline').innerHTML = STOPS.map(s => `
      <div class="tl-item">
        <div class="d-flex justify-content-between flex-wrap gap-1">
          <span>${d.device} ,${s.note ? ` <span class="text-success">${s.note}</span>` : ''}</span>
          <span class="mw-small">${s.late ? '<span class="badge badge-late me-2"><i class="bi bi-clock"></i> late priority</span>' : ''}${s.act ? `${d.date}, ${s.act}` : ''}</span>
        </div>
        <div class="small mt-2">${s.name} - ${s.dir} at Day +${s.day} , &nbsp;${s.time}</div>
        <div class="mw-small">${s.addr}</div>
      </div>`).join('');
    renderReasons();
    $('reasonForm').classList.remove('was-validated'); $('reason').value = '';
    modal.show();
  }
  function renderReasons() {
    $('reasonList').innerHTML = current.reasons.map(r => `<div class="border rounded p-2 mb-1 bg-light"><i class="bi bi-chat-left-text me-1"></i>${r.text}<div class="mw-small">${r.at}</div></div>`).join('');
  }

  modalEl.addEventListener('shown.bs.modal', () => {
    if (!map) {
      map = L.map('routeMap').setView([-6.21, 106.94], 11);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
    }
    map.invalidateSize();
    if (routeLayer) map.removeLayer(routeLayer);
    routeLayer = L.layerGroup().addTo(map);
    const path = [[-6.2349, 106.9896], [-6.225, 106.96], [-6.215, 106.93], [-6.205, 106.905], [-6.1946, 106.8885]];
    L.polyline(path, { color: '#3b6fd8', weight: 6, opacity: .85 }).addTo(routeLayer);
    L.polyline(path.slice(0, 3), { color: '#f59e0b', weight: 4 }).addTo(routeLayer);
    STOPS.slice(0, 2).forEach((s, i) => L.marker(s.ll, { icon: L.divIcon({ className: '', html: `<i class="bi bi-geo-alt-fill fs-3" style="color:${i ? '#ef4444' : '#f5b301'};position:relative;left:-10px;top:-28px"></i>` }) })
      .bindPopup(`<b>${s.name}</b><br><small>${s.addr}</small>`).addTo(routeLayer));
    L.marker(path[2], { icon: L.divIcon({ className: '', html: '<i class="bi bi-truck-front-fill fs-4 text-danger" style="position:relative;left:-10px;top:-14px"></i>' }) })
      .bindPopup(current.device).addTo(routeLayer);
    map.fitBounds(L.latLngBounds(path), { padding: [40, 40] });
  });

  $('tbody').addEventListener('click', e => { const b = e.target.closest('[data-detail]'); if (b) openDetail(+b.dataset.detail); });

  $('reasonForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target; f.classList.add('was-validated');
    if (!f.checkValidity()) return;
    current.reasons.push({ text: $('reason').value.trim(), at: new Date().toLocaleString('id-ID') });
    $('reason').value = ''; f.classList.remove('was-validated');
    renderReasons(); tbl.render();
    MW.toast('Reason berhasil dikirim', 'success');
  });

  // The detail page opens the first route straight away
  if (document.body.dataset.page === 'detail-routeplan') openDetail(0);
});
