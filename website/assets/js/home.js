/* Dashboard page */
document.addEventListener('DOMContentLoaded', () => {
  const C = { orange: '#fb9a3c', blue: '#14629f', red: '#f2454f' };

  // Count-up animation
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = +el.dataset.count; let n = 0;
    const step = Math.ceil(target / 40);
    const t = setInterval(() => { n = Math.min(target, n + step); el.textContent = n; if (n >= target) clearInterval(t); }, 20);
  });

  // Dashed gauge (Online 90%)
  (function gauge() {
    const cv = document.getElementById('gauge'), ctx = cv.getContext('2d');
    const pct = 1370 / 1522, segs = 30, cx = 80, cy = 80;
    let shown = 0;
    function draw(p) {
      ctx.clearRect(0, 0, 160, 160);
      for (let i = 0; i < segs; i++) {
        const a = Math.PI * 0.75 + (Math.PI * 1.5) * (i / (segs - 1));
        ctx.strokeStyle = i / segs < p ? '#13b5cf' : '#d5f1f6';
        ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
        ctx.lineTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72);
        ctx.stroke();
      }
      document.getElementById('gaugeVal').textContent = Math.round(p * 100) + '%';
    }
    const t = setInterval(() => { shown = Math.min(pct, shown + 0.03); draw(shown); if (shown >= pct) clearInterval(t); }, 25);
  })();

  // Alert cards
  const cards = [
    { t: 'Total Alert', v: 6643, pill: '14 hari', pc: 'pill-gray', cls: '', d: 'Rata-rata 474,5 alert/hari' },
    { t: 'Indikasi Kelelahan', v: 2243, pill: '33,8%', pc: 'pill-orange', cls: 'text-warning', color: C.orange, d: 'Mata terpejam, menguap, wajah tak terdeteksi' },
    { t: 'Distraksi / Tidak Fokus', v: 1523, pill: '22,9%', pc: 'pill-blue', color: C.blue, d: 'Distraksi, menelepon, merokok, sabuk pengaman' },
    { t: 'Risiko Tabrakan', v: 2877, pill: '43,3%', pc: 'pill-red', color: C.red, d: 'Benturan, tabrakan depan, jarak terlalu dekat' },
  ];
  document.getElementById('alertCards').innerHTML = cards.map(c => `
    <div class="col-md-6 col-xl-3"><div class="mw-card p-3 h-100">
      <div class="d-flex justify-content-between"><span class="mw-label">${c.t}</span><span class="pill ${c.pc}">${c.pill}</span></div>
      <div class="fs-3 my-1" style="color:${c.color || 'inherit'}">${c.v}</div>
      <div class="mw-small">${c.d}</div>
    </div></div>`).join('');

  // Daily trend (stacked bar)
  const days = ['12 Nov','13 Nov','14 Nov','15 Nov','16 Nov','17 Nov','18 Nov','19 Nov','20 Nov','21 Nov','22 Nov','23 Nov','24 Nov','25 Nov'];
  const kel = [180,110,25,0,0,0,150,170,135,140,300,400,450,170];
  const dis = [95,110,25,0,0,0,110,110,115,85,180,290,300,55];
  const ris = [200,170,60,0,0,0,180,290,210,230,570,370,460,120];
  const chart = new Chart(document.getElementById('trendChart'), {
    type: 'bar',
    data: { labels: days, datasets: [
      { label: 'Kelelahan', data: kel, backgroundColor: C.orange },
      { label: 'Distraksi', data: dis, backgroundColor: C.blue },
      { label: 'Risiko tabrakan', data: ris, backgroundColor: C.red },
    ]},
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top', align: 'start', labels: { boxWidth: 8, boxHeight: 8, font: { size: 11 } } },
                 tooltip: { mode: 'index', intersect: false } },
      scales: { x: { stacked: true, grid: { display: false }, ticks: { font: { size: 9 } } },
                y: { stacked: true, ticks: { font: { size: 9 } } } },
      datasets: { bar: { barPercentage: 0.25, categoryPercentage: 0.9 } },
    }
  });
  document.querySelectorAll('[data-range]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-range]').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    const n = +b.dataset.range;
    chart.data.labels = days.slice(-n);
    chart.data.datasets[0].data = kel.slice(-n);
    chart.data.datasets[1].data = dis.slice(-n);
    chart.data.datasets[2].data = ris.slice(-n);
    chart.update();
  }));

  // Alert types (progress bars)
  const types = [
    ['Pengenalan Wajah Gagal', 1684, '25,3', C.orange], ['Tabrakan Depan', 969, '14,6', C.red],
    ['Jarak Terlalu Dekat', 718, '10,8', C.red], ['Benturan', 682, '10,3', C.red],
    ['Tidak Pakai Sabuk', 670, '10,1', C.blue], ['Distraksi / Tidak Fokus', 641, '9,6', C.blue],
    ['Keluar Lajur', 508, '7,6', C.red], ['Mata Terpejam', 211, '3,2', C.orange],
    ['Menelepon', 207, '3,1', C.blue], ['Wajah Tak Terdeteksi', 200, '3,0', C.orange],
    ['Menguap', 148, '2,2', C.orange], ['Merokok', 5, '0,1', C.blue],
  ];
  const box = document.getElementById('alertTypes');
  box.innerHTML = types.map(([n, v, p, c]) => `
    <div class="alert-type" role="button" style="transition:opacity .2s">
      <div class="d-flex justify-content-between" style="font-size:.72rem"><span>${n}</span><span><b>${v}</b> <span class="text-muted">(${p}%)</span></span></div>
      <div class="alert-bar"><div style="width:0;background:${c}" data-w="${v / 1684 * 100}"></div></div>
    </div>`).join('');
  requestAnimationFrame(() => box.querySelectorAll('[data-w]').forEach(d => d.style.width = d.dataset.w + '%'));
  box.addEventListener('click', e => {
    const item = e.target.closest('.alert-type'); if (!item) return;
    const on = item.classList.toggle('sel');
    box.querySelectorAll('.alert-type').forEach(x => x.style.opacity = (!on || x === item) ? 1 : 0.35);
    if (!on) box.querySelectorAll('.alert-type').forEach(x => x.classList.remove('sel'));
    else box.querySelectorAll('.alert-type').forEach(x => x !== item && x.classList.remove('sel'));
  });
});
