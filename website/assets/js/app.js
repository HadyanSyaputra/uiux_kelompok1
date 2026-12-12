/* ===== myway.id — shared layout & helpers ===== */
(function () {
  'use strict';

  const MENU = [
    { key: 'dashboard', label: 'Dashboard', icon: 'bi-house', href: 'home.html' },
    { key: 'monitor', label: 'Monitor', icon: 'bi-display', href: 'monitor.html' },
    { key: 'video', label: 'Video', icon: 'bi-camera-video', href: '#', soon: true },
    {
      key: 'reports', label: 'Reports', icon: 'bi-file-earmark-text', children: [
        { key: 'report-trip', label: 'Trip Report', icon: 'bi-signpost-split', href: 'report-trip.html' },
        { key: 'report-parking', label: 'Parking Report', icon: 'bi-p-circle', href: 'report-parking.html' },
        { key: 'report-idling', label: 'Idling Report', icon: 'bi-hourglass-split', href: 'report-idling.html' },
      ]
    },
    {
      key: 'routeplan', label: 'Route Plan', icon: 'bi-sign-turn-right', children: [
        { key: 'routeplan', label: 'Route Fleet - Vehicle', icon: 'bi-truck', href: 'routeplan.html' },
        { key: 'detail-routeplan', label: 'Detail Route Plan', icon: 'bi-map', href: 'detail-routeplan.html' },
      ]
    },
    {
      key: 'fuel', label: 'Fuel', icon: 'bi-droplet', children: [
        { key: 'fuel', label: 'Fuel Purchase', icon: 'bi-fuel-pump', href: 'fuel.html' },
      ]
    },
    {
      key: 'vehicle', label: 'Vehicle', icon: 'bi-truck-front', children: [
        { label: 'Vehicle List', icon: 'bi-list-ul', soon: true },
        { label: 'Maintenance', icon: 'bi-wrench', soon: true },
      ]
    },
    {
      key: 'datasupport', label: 'Data Support', icon: 'bi-grid', children: [
        { label: 'Driver', icon: 'bi-person-badge', soon: true },
        { label: 'Geofence', icon: 'bi-bounding-box', soon: true },
      ]
    },
    {
      key: 'setting', label: 'Setting', icon: 'bi-gear', children: [
        { label: 'User Management', icon: 'bi-people', soon: true },
        { label: 'Notification', icon: 'bi-bell', soon: true },
      ]
    },
  ];

  // Which top menu is active for each page
  const PARENT = {
    'report-trip': 'reports', 'report-parking': 'reports', 'report-idling': 'reports',
    'routeplan': 'routeplan', 'detail-routeplan': 'routeplan', 'fuel': 'fuel',
  };

  function buildHeader(page) {
    const top = document.createElement('header');
    top.className = 'mw-topbar d-flex align-items-center justify-content-between px-3';
    top.innerHTML = `
      <a href="home.html"><img src="assets/img/logo.svg" alt="myway.id" class="logo"></a>
      <div class="d-flex align-items-center gap-3">
        <div class="dropdown">
          <a href="#" class="mw-bell" data-bs-toggle="dropdown" aria-label="Notifikasi"><i class="bi bi-bell"></i><span class="dot"></span></a>
          <div class="dropdown-menu dropdown-menu-end p-0" style="width:280px">
            <div class="px-3 py-2 border-bottom fw-semibold">Notifikasi</div>
            <a class="dropdown-item py-2 small" href="report-idling.html"><i class="bi bi-exclamation-triangle text-warning me-2"></i>B 9958 FFX idling &gt; 4 menit</a>
            <a class="dropdown-item py-2 small" href="monitor.html"><i class="bi bi-wifi-off text-secondary me-2"></i>157 device offline</a>
            <a class="dropdown-item py-2 small" href="routeplan.html"><i class="bi bi-clock text-danger me-2"></i>RUTE 15 BEKASI late priority</a>
          </div>
        </div>
        <div class="dropdown">
          <a href="#" class="avatar-wrap d-inline-block" data-bs-toggle="dropdown" aria-label="Akun"><img src="assets/img/avatar.svg" class="avatar" alt=""></a>
          <ul class="dropdown-menu dropdown-menu-end">
            <li><span class="dropdown-item-text small text-muted">Masuk sebagai <b id="mwUser">admin</b></span></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" data-soon><i class="bi bi-person me-2"></i>Profile</a></li>
            <li><a class="dropdown-item text-danger" href="login.html" id="mwLogout"><i class="bi bi-box-arrow-right me-2"></i>Logout</a></li>
          </ul>
        </div>
      </div>`;

    const activeTop = PARENT[page] || page;
    const nav = document.createElement('nav');
    nav.className = 'mw-menu navbar navbar-expand-lg py-1 px-2';
    const items = MENU.map(m => {
      const isActive = m.key === activeTop ? ' active' : '';
      if (!m.children) {
        return `<li class="nav-item"><a class="nav-link${isActive}" href="${m.href}" ${m.soon ? 'data-soon' : ''}><i class="bi ${m.icon}"></i>${m.label}</a></li>`;
      }
      const sub = m.children.map(c =>
        `<li><a class="dropdown-item${c.key === page ? ' active' : ''}" href="${c.href || '#'}" ${c.soon ? 'data-soon' : ''}><i class="bi ${c.icon}"></i>${c.label}</a></li>`
      ).join('');
      return `<li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle${isActive}" href="#" data-bs-toggle="dropdown"><i class="bi ${m.icon}"></i>${m.label}<i class="bi bi-chevron-down caret"></i></a>
          <ul class="dropdown-menu">${sub}</ul></li>`;
    }).join('');
    nav.innerHTML = `
      <button class="navbar-toggler btn-sm" type="button" data-bs-toggle="collapse" data-bs-target="#mwNav" aria-label="Menu"><i class="bi bi-list"></i></button>
      <div class="collapse navbar-collapse" id="mwNav"><ul class="navbar-nav gap-1">${items}</ul></div>`;

    document.body.prepend(nav);
    document.body.prepend(top);

    const u = sessionStorage.getItem('mwUser');
    if (u) document.getElementById('mwUser').textContent = u;
    document.getElementById('mwLogout').addEventListener('click', () => sessionStorage.removeItem('mwUser'));
  }

  // ---------- Toast ----------
  function toast(msg, type = 'primary') {
    let box = document.querySelector('.mw-toast');
    if (!box) { box = document.createElement('div'); box.className = 'mw-toast'; document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = `toast align-items-center text-bg-${type} border-0 mb-2`;
    el.innerHTML = `<div class="d-flex"><div class="toast-body">${msg}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    box.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 2500 });
    t.show();
    el.addEventListener('hidden.bs.toast', () => el.remove());
  }

  // ---------- CSV export ----------
  function exportCSV(filename, headers, rows) {
    const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`Export <b>${filename}</b> berhasil`, 'success');
  }

  /* ---------- Data table with search, page size & round pagination ----------
     opts: { tbody, pager, info, sizeInput, data, row(item,i), filter(item) } */
  function table(opts) {
    const state = { page: 1, size: parseInt(opts.sizeInput?.value, 10) || 10 };
    const rows = () => opts.data.filter(d => !opts.filter || opts.filter(d));

    function pages(total, cur) {
      if (total <= 7) return [...Array(total)].map((_, i) => i + 1);
      const list = [1, 2, 3, 4, 5];
      if (cur > 4 && cur < total - 1) { list.splice(1, 4, '…', cur - 1, cur, cur + 1); }
      list.push('…', total);
      return [...new Set(list)];
    }

    function render() {
      const all = rows();
      const total = Math.max(1, Math.ceil(all.length / state.size));
      if (state.page > total) state.page = total;
      const start = (state.page - 1) * state.size;
      const slice = all.slice(start, start + state.size);
      opts.tbody.innerHTML = slice.length
        ? slice.map((d, i) => opts.row(d, start + i)).join('')
        : `<tr><td colspan="20" class="text-center text-muted py-5"><i class="bi bi-inbox fs-3 d-block mb-1"></i>Data tidak ditemukan</td></tr>`;
      if (opts.info) opts.info.textContent = `Showing ${all.length ? start + 1 : 0} to ${start + slice.length} of ${all.length.toLocaleString('en-US')} entries`;
      if (opts.pager) {
        const btns = [`<button data-p="prev" ${state.page === 1 ? 'disabled' : ''} aria-label="Previous"><i class="bi bi-chevron-left"></i></button>`];
        pages(total, state.page).forEach(p => {
          btns.push(p === '…' ? '<button disabled>…</button>'
            : `<button data-p="${p}" class="${p === state.page ? 'active' : ''} ${p > 99 ? 'wide' : ''}">${p}</button>`);
        });
        btns.push(`<button data-p="next" ${state.page === total ? 'disabled' : ''} aria-label="Next"><i class="bi bi-chevron-right"></i></button>`);
        opts.pager.innerHTML = btns.join('');
      }
      opts.onRender && opts.onRender(slice);
    }

    opts.pager?.addEventListener('click', e => {
      const b = e.target.closest('button[data-p]');
      if (!b) return;
      const p = b.dataset.p;
      state.page = p === 'prev' ? state.page - 1 : p === 'next' ? state.page + 1 : parseInt(p, 10);
      render();
    });
    opts.sizeInput?.addEventListener('change', () => {
      state.size = Math.max(1, parseInt(opts.sizeInput.value, 10) || 10);
      state.page = 1; render();
    });

    render();
    return { render, reset() { state.page = 1; render(); }, rows };
  }

  // ---------- Small utilities ----------
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = arr => arr[rand(0, arr.length - 1)];
  const pad = n => String(n).padStart(2, '0');
  const fmt = n => Number(n).toLocaleString('en-US');
  const secToHMS = s => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
  const vehIcon = (type) => `<i class="bi ${type === 'moto' ? 'bi-bicycle' : 'bi-truck-front'} veh-icon"></i>`;
  // Seeded random so tables stay the same between reloads
  function seeded(seed) { return () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  window.MW = { toast, exportCSV, table, rand, pick, pad, fmt, secToHMS, vehIcon, seeded };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page && page !== 'login') buildHeader(page);

    // "coming soon" links
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-soon]');
      if (a) { e.preventDefault(); toast(`Menu <b>${a.textContent.trim()}</b> belum tersedia pada demo ini`, 'secondary'); }
    });
  });
})();
