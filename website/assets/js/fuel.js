/* Fuel purchase list */
document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const KEY = 'mwFuel';
  const SEED = [
    ['Cindy', 'moto', 'SALES CAKRA', '2026-03-04T21:39', 'PERTALITE', 3, 30000, 'Cindy', 'SPBU COCO 31.171.01 Bekasi', 'Jl. Ahmad Yani', 1],
    ['null', 'car', '', '2025-12-08T10:23', 'PERTALITE', 1, 10000, 'Rizky', 'SPBU COCO 11.201.101 Yos Sudarso', 'Jl. Kl. Yos Sudarso No. 6 Medan', 1],
    ['null', 'car', '', '2025-04-19T13:48', 'PERTALITE', 30, 300000, 'Ali Ramadan', 'SPBU Harapan Indah', '', 1],
    ['null', 'car', '', '2025-04-19T10:24', 'PERTALITE', 1, 10000, 'Ali Ramadan', 'SPBU Harapan Indah', '', 1],
    ['KT 8067 YS', 'car', 'PLN Tarakan', '2024-05-14T01:10', 'PERTAMAX', 42.64, 550000, '', 'SPBU 41.512.02 KM 360 B', 'Tol Transjawa Rest Area Km 360 B', 1],
    ['KT 1794 YG', 'car', 'PLN Tarakan', '2024-04-28T12:08', 'PERTAMAX', 31.01, 400000, '', 'SPBU 51.833.01 A. Yani', 'Jl. Raya Mantang, Peresak, Kec. Narmada, Kabupaten', 0],
    ['KT 1803 YG', 'car', 'PLN Tarakan', '2024-04-25T01:42', 'PERTAMAX', 38.76, 500000, '', 'SPBU 41.512.02 KM 360 B', 'Tol Transjawa Rest Area Km 360 B', 1],
    ['KT 8067 YS', 'car', 'PLN Tarakan', '2024-04-24T08:20', 'PERTAMAX', 23.26, 300000, '', 'SPBU COCO 11.201.101 Yos Sudarso', 'Jl. Kl. Yos Sudarso No. 6 Medan', 0],
    ['KT 1794 YG', 'car', 'PLN Tarakan', '2024-04-20T01:23', 'PERTAMAX', 15.5, 200000, '', 'SPBU COCO 41.551.01 Lempuyangan', 'Jl. Kompol Bambang Suprapto No 34, Baciro, Gondoku', 0],
    ['KT 1803 YG', 'car', 'PLN Tarakan', '2024-04-19T07:45', 'PERTAMAX', 15.5, 200000, '', 'SPBU COCO 34.402.30 Bandung - Laswi (KSO)', 'Jl. Laswi No. 61', 0],
  ];
  function seedData() {
    const out = SEED.map(s => ({ name: s[0], type: s[1], group: s[2], dt: s[3], fuel: s[4], litre: s[5], nominal: s[6], driver: s[7], spbu: s[8], addr: s[9], receipt: !!s[10] }));
    // pad to 47 entries like the reference
    for (let i = 0; out.length < 47; i++) {
      const b = SEED[4 + (i % 6)], d = new Date(2024, 3, 18 - Math.floor(i / 2), (i * 5) % 24, (i * 13) % 60);
      out.push({ name: b[0], type: 'car', group: b[2], dt: d.toISOString().slice(0, 16), fuel: b[4], litre: +(15 + (i * 7.3) % 30).toFixed(2), nominal: 0, driver: '', spbu: b[8], addr: b[9], receipt: i % 3 === 0 });
      out[out.length - 1].nominal = Math.round(out[out.length - 1].litre * 12900 / 1000) * 1000;
    }
    return out.map((r, i) => ({ ...r, id: i + 1 }));
  }
  let data = JSON.parse(localStorage.getItem(KEY) || 'null') || seedData();
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));

  const row = r => {
    const [d, t] = r.dt.split('T');
    return `<tr>
      <td><div class="d-flex align-items-center gap-2">${MW.vehIcon(r.type)}<div><div class="name">${r.name}</div><div class="sub">CK06</div></div></div></td>
      <td>${r.group}</td><td>${d}<br>${t}</td><td class="text-center">${r.fuel}</td>
      <td class="text-end">${(+r.litre).toFixed(2)}</td><td class="text-end">${MW.fmt(r.nominal)}</td><td>${r.driver}</td>
      <td>${r.spbu}${r.addr ? `<div class="sub">${r.addr}</div>` : ''}</td>
      <td class="text-end"><button class="btn btn-link text-danger p-0 d-block ms-auto" data-del="${r.id}" title="Hapus" aria-label="Hapus"><i class="bi bi-trash"></i></button>
        ${r.receipt ? `<button class="btn btn-link text-secondary p-0 d-block ms-auto" data-receipt="${r.id}" title="Lihat struk" aria-label="Lihat struk"><i class="bi bi-upc-scan"></i></button>` : ''}</td></tr>`;
  };

  const filter = r => {
    const q = $('fDevice').value.trim().toLowerCase();
    return (!q || `${r.name} ${r.driver} ${r.spbu}`.toLowerCase().includes(q)) &&
      (!$('fFrom').value || r.dt >= $('fFrom').value) && (!$('fTo').value || r.dt <= $('fTo').value);
  };
  const sorted = () => data.sort((a, b) => b.dt.localeCompare(a.dt));
  sorted();
  const tbl = MW.table({ tbody: $('tbody'), pager: $('pager'), info: $('info'), sizeInput: $('pageSize'), data, row, filter });

  ['fFrom', 'fTo'].forEach(id => $(id).addEventListener('change', tbl.reset));
  $('fDevice').addEventListener('input', tbl.reset);
  $('filterForm').addEventListener('submit', e => { e.preventDefault(); tbl.reset(); });

  // delete / receipt
  $('tbody').addEventListener('click', e => {
    const del = e.target.closest('[data-del]');
    if (del) {
      const r = data.find(x => x.id === +del.dataset.del);
      if (confirm(`Hapus pembelian ${r.name} (${r.dt.replace('T', ' ')})?`)) {
        data.splice(data.indexOf(r), 1); save(); tbl.render(); MW.toast('Data dihapus', 'danger');
      }
      return;
    }
    const rc = e.target.closest('[data-receipt]');
    if (rc) {
      const r = data.find(x => x.id === +rc.dataset.receipt);
      $('receiptBody').innerHTML = r.img ? `<img src="${r.img}" class="img-fluid rounded mb-2" alt="Struk">` : '';
      $('receiptBody').innerHTML += `<div class="font-monospace border rounded p-2 bg-light">
        <div class="text-center fw-bold">${r.spbu}</div><div class="text-center mw-small mb-2">${r.addr}</div>
        <div class="d-flex justify-content-between"><span>Waktu</span><span>${r.dt.replace('T', ' ')}</span></div>
        <div class="d-flex justify-content-between"><span>Produk</span><span>${r.fuel}</span></div>
        <div class="d-flex justify-content-between"><span>Volume</span><span>${(+r.litre).toFixed(2)} L</span></div>
        <div class="d-flex justify-content-between fw-bold border-top mt-1 pt-1"><span>Total</span><span>Rp ${MW.fmt(r.nominal)}</span></div></div>`;
      bootstrap.Modal.getOrCreateInstance($('receiptModal')).show();
    }
  });

  // add form
  $('devList').innerHTML = [...new Set(data.map(d => d.name))].filter(n => n !== 'null').map(n => `<option value="${n}">`).join('');
  const calc = () => { $('aNominal').value = MW.fmt(Math.round(($('aLitre').value || 0) * ($('aPrice').value || 0))); };
  ['aLitre', 'aPrice'].forEach(id => $(id).addEventListener('input', calc));
  $('aName').addEventListener('change', () => { const m = data.find(d => d.name === $('aName').value); if (m && !$('aGroup').value) $('aGroup').value = m.group; });
  let imgData = null;
  $('aStruk').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { imgData = rd.result; $('aPreview').src = imgData; $('aPreview').classList.remove('d-none'); };
    rd.readAsDataURL(f);
  });
  $('addModal').addEventListener('show.bs.modal', () => {
    const n = new Date(); n.setMinutes(n.getMinutes() - n.getTimezoneOffset());
    $('aDate').value = n.toISOString().slice(0, 16);
  });
  $('addForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target; f.classList.add('was-validated');
    if (!f.checkValidity()) return;
    const item = { id: Math.max(0, ...data.map(d => d.id)) + 1, name: $('aName').value.trim(), type: 'car', group: $('aGroup').value.trim(),
      dt: $('aDate').value, fuel: $('aFuel').value, litre: +$('aLitre').value, nominal: Math.round($('aLitre').value * $('aPrice').value),
      driver: $('aDriver').value.trim(), spbu: $('aSpbu').value.trim(), addr: $('aAddr').value.trim(), receipt: true, img: imgData };
    data.push(item); sorted();
    try { save(); } catch (_) { item.img = null; save(); }
    f.reset(); f.classList.remove('was-validated'); imgData = null; $('aPreview').classList.add('d-none');
    bootstrap.Modal.getInstance($('addModal')).hide();
    tbl.reset(); MW.toast('Fuel purchase berhasil ditambahkan', 'success');
  });
});
