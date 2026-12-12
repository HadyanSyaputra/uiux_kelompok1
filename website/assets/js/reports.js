/* Trip / Parking / Idling reports */
document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  const R = MW.seeded(page.length * 31);
  const pick = a => a[Math.floor(R() * a.length)];
  const int = (a, b) => Math.floor(R() * (b - a + 1)) + a;

  const NAMES = ['D8083FV | TER-04 | SPP BD-KPC SJT', 'B9445PCY | TER-05 | SPP BD-AGP LDK', 'D9163BA | SEK | Mataram - Bima 2',
    'B9380PXC | TER-02 | Tenggarong - Jahab - Jambuk Makmur - Tenggarong', 'B 1584 FNQ', 'B 2216 SNQ', 'KT 1627 YV BTG 5.1',
    'B 9674 WV (CDDL)POSTAL', 'D 8472 FW', 'D 8395 FY', 'B 9667 TAY/KRJ/LOSBAK', 'B 9570 KUE/KRJ TEGUH/LOSBAK', 'B 9132 KRX/KRJ/BOX',
    'D 8536 FX', 'B9324PXS | SEK | Semarang - Blora 2', 'B 9689 PXR (FUSO)SCM', 'B 1262 SDU', 'B 9699 PXR (FUSO)SCM_DEVRI',
    'BG 8021 XA', 'B 1402 FNR', 'B 9958 FFX'];
  const GROUPS = ['BANDUNG', 'SEKUNDER', 'TENGGARONG', 'VFE34 RILLINE', 'DEFAULT GROUP', 'RO JABODETABEK', 'SUMATERA SELATAN',
    'DC03 KRAMAT JATI', 'RO JAWA TENGAH', 'BO SUMATERA BAGIAN SELATAN', 'RO SUMATERA BAGIAN TENGAH'];
  const LOCS = ['Jalan Kantor PT POS, Sekejati, Buahbatu, Bandung', 'Taman PT POS Indonesia, Jalan Soekarno Hatta', 'Dermaga 2 Pototano, Upt Tambak, Sumbawa Barat',
    'Bankaltim, Jalan Poros Samarinda, Tenggarong', 'Pasar HWI-Lindeteves Pusat Sarana, Jakarta', 'Jalan Radin Inten II, RW 07, Duren Sawit',
    'Jatibening, Bekasi, West Java, Java', 'Martadinata, Kutai Timur, East Kalimantan', 'Komplek Kemang IFI Graha, Jatirasa, Bekasi',
    'Pintu Keluar Pasar Induk, Jalan Raya Bogor, Kramat Jati', 'Gandus, Palembang, South Sumatra, Sumatra', 'SPBU 44.502.20, Jalan Potrosari II, RW 01, Semarang',
    'Gereja GSJA, Jalan Kwini, RW 01, Senen, Jakarta Pusat', 'Kecamatan Koto Gasib, Siak, Riau, Sumatra', 'Rest Area KM 19, Jalan Inspeksi Kalimalang',
    'Jalan Bulevar Harapan Indah, Kota Harapan Indah, Bekasi'];

  const COUNT = { 'report-trip': 1000, 'report-parking': 1000, 'report-idling': 2000 }[page];
  let base = new Date('2026-11-24T23:59:00').getTime();
  const fmtDT = t => { const d = new Date(t); return `${d.getFullYear()}-${MW.pad(d.getMonth() + 1)}-${MW.pad(d.getDate())} ${MW.pad(d.getHours())}:${MW.pad(d.getMinutes())}:${MW.pad(d.getSeconds())}`; };

  function makeRows() {
    const out = [];
    for (let i = 0; i < COUNT; i++) {
      base -= int(20, 400) * 1000;
      const dur = page === 'report-trip' ? int(20, 600) : page === 'report-parking' ? int(1, 200) : int(60, 520);
      const name = pick(NAMES);
      const r = { name, group: pick(GROUPS), sub: R() < .85 ? 'CK06' : 'CK07', user: R() < .7 ? 'admin' : 'operator',
        start: base - dur * 1000, end: base, dur, loc: pick(LOCS), loc2: pick(LOCS) };
      r.km = +(dur * R() * 0.015).toFixed(2);
      r.fuel = +(page === 'report-idling' ? dur * 0.00027 : r.km * 0.07).toFixed(2);
      r.idr = page === 'report-idling' ? +(r.fuel * 10000).toFixed(2) : Math.round(r.fuel * 10000 + int(20, 100));
      r.avg = +(r.km / (dur / 3600) || 0).toFixed(2); r.max = Math.round(r.avg * 1.5 + int(1, 15));
      out.push(r);
    }
    return out;
  }
  let data = makeRows();

  const nameCell = r => `<td><div class="d-flex align-items-center gap-2">${MW.vehIcon()}<div><div class="name">${r.name}</div><div class="sub">${r.sub}</div></div></div></td>`;
  const dtCell = t => { const [d, h] = fmtDT(t).split(' '); return `<td style="width:84px">${d}<br>${h}</td>`; };
  const locLink = (l, pre) => `<a href="https://www.openstreetmap.org/search?query=${encodeURIComponent(l)}" target="_blank" rel="noopener" class="loc text-decoration-none" title="${l}">${pre ? `<small>${pre}</small> ` : ''}${l}</a>`;

  const CFG = {
    'report-trip': {
      head: ['Name', 'Group', 'Start Time', 'End Time', 'Duration', 'Mileage (KM)', 'Fuel (L) / Nominal (IDR)', 'Speed Avg / Max', 'Location'],
      row: r => `<tr>${nameCell(r)}<td>${r.group}</td>${dtCell(r.start)}${dtCell(r.end)}<td>${MW.secToHMS(r.dur)}</td><td>${r.km}</td>
        <td>${r.fuel.toFixed(2)} l<div class="sub">${MW.fmt(r.idr)} IDR</div></td><td>${r.avg}<div class="sub">max ${r.max}</div></td>
        <td>${locLink(r.loc, 'Start')}${locLink(r.loc2, 'End')}</td></tr>`,
      csv: r => [r.name, r.group, fmtDT(r.start), fmtDT(r.end), MW.secToHMS(r.dur), r.km, r.fuel, r.idr, r.avg, r.max, r.loc, r.loc2],
      csvHead: ['Name', 'Group', 'Start', 'End', 'Duration', 'Mileage KM', 'Fuel L', 'Nominal IDR', 'Speed Avg', 'Speed Max', 'Start Location', 'End Location'],
    },
    'report-parking': {
      head: ['Name', 'Group', 'Start Time', 'End Time', 'Location', 'Duration'],
      row: r => `<tr>${nameCell(r)}<td>${r.group}</td>${dtCell(r.start)}${dtCell(r.end)}<td>${locLink(r.loc)}</td><td>${MW.secToHMS(r.dur)}</td></tr>`,
      csv: r => [r.name, r.group, fmtDT(r.start), fmtDT(r.end), r.loc, MW.secToHMS(r.dur)],
      csvHead: ['Name', 'Group', 'Start', 'End', 'Location', 'Duration'],
    },
    'report-idling': {
      head: ['Name', 'Group', 'Start Time', 'End Time', 'Location', 'Duration', 'Fuel (L)', 'Nominal (IDR)'],
      row: r => `<tr>${nameCell(r)}<td>${r.group}</td>${dtCell(r.start)}${dtCell(r.end)}<td>${locLink(r.loc)}</td><td>${MW.secToHMS(r.dur)}</td><td>${r.fuel.toFixed(2)}</td><td class="text-end">${r.idr.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>`,
      csv: r => [r.name, r.group, fmtDT(r.start), fmtDT(r.end), r.loc, MW.secToHMS(r.dur), r.fuel, r.idr],
      csvHead: ['Name', 'Group', 'Start', 'End', 'Location', 'Duration', 'Fuel L', 'Nominal IDR'],
    },
  }[page];

  document.getElementById('thead').innerHTML = CFG.head.map(h => `<th>${h}</th>`).join('');
  document.getElementById('fGroup').innerHTML += GROUPS.map(g => `<option>${g}</option>`).join('');

  const $ = id => document.getElementById(id);
  const filter = r => {
    const q = $('fDevice').value.trim().toLowerCase();
    const from = $('fFrom').value ? new Date($('fFrom').value).getTime() : null;
    const to = $('fTo').value ? new Date($('fTo').value).getTime() : null;
    return (!q || r.name.toLowerCase().includes(q)) && (!$('fGroup').value || r.group === $('fGroup').value) &&
      (!$('fUser').value || r.user === $('fUser').value) && (!$('fSub').value || r.sub === $('fSub').value) &&
      (!from || r.start >= from) && (!to || r.end <= to);
  };

  const tbl = MW.table({ tbody: $('tbody'), pager: $('pager'), info: $('info'), sizeInput: $('pageSize'), data, row: CFG.row, filter });

  ['fFrom', 'fTo', 'fUser', 'fGroup', 'fSub'].forEach(id => $(id).addEventListener('change', tbl.reset));
  $('fDevice').addEventListener('input', tbl.reset);
  $('filterForm').addEventListener('submit', e => { e.preventDefault(); tbl.reset(); });
  $('btnRefresh').addEventListener('click', function () {
    this.disabled = true; this.querySelector('i').classList.add('spin');
    $('tbody').style.opacity = .4;
    setTimeout(() => { $('tbody').style.opacity = 1; this.disabled = false; tbl.render(); MW.toast('Data diperbarui', 'success'); }, 600);
  });
  $('btnExport').addEventListener('click', () => MW.exportCSV(`${page}.csv`, CFG.csvHead, tbl.rows().map(CFG.csv)));
});
