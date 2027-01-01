/* Dipakai bersama oleh index.html, galeri.html, dan jadwal.html */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const html = document.documentElement;

  /* ---------- Navigasi + menu HP ---------- */
  const nav = $('.nav');
  const menuBtn = $('.menu-btn');
  const cekGulir = () => nav.classList.toggle('gulir', scrollY > 30);
  addEventListener('scroll', cekGulir, { passive: true });
  cekGulir();

  const aturMenu = (buka) => {
    nav.classList.toggle('buka', buka);
    menuBtn.setAttribute('aria-expanded', buka);
  };
  menuBtn.addEventListener('click', () => aturMenu(!nav.classList.contains('buka')));
  $$('.nav-link a').forEach((a) => a.addEventListener('click', () => aturMenu(false)));

  /* ---------- Mode gelap / terang ---------- */
  const temaBtn = $('.tema-btn');
  const aturTema = (tema) => {
    html.dataset.tema = tema;
    const gelap = tema === 'gelap';
    temaBtn.innerHTML = `<i class="fas fa-${gelap ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
    temaBtn.setAttribute('aria-label', gelap ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
    temaBtn.title = temaBtn.getAttribute('aria-label');
  };
  aturTema(html.dataset.tema || 'gelap');
  temaBtn.addEventListener('click', () => {
    const baru = html.dataset.tema === 'gelap' ? 'terang' : 'gelap';
    aturTema(baru);
    try { localStorage.setItem('tema', baru); } catch (e) { /* penyimpanan diblokir */ }
  });

  /* ---------- Lihat foto besar ---------- */
  const layar = document.createElement('dialog');
  layar.className = 'layar';
  layar.setAttribute('aria-label', 'Foto diperbesar');
  layar.innerHTML = `
    <button class="tutup" aria-label="Tutup"><i class="fas fa-xmark"></i></button>
    <button class="kiri" aria-label="Foto sebelumnya"><i class="fas fa-chevron-left"></i></button>
    <div class="layar-foto"><img alt=""></div>
    <button class="kanan" aria-label="Foto berikutnya"><i class="fas fa-chevron-right"></i></button>
    <p class="layar-ket"></p>`;
  document.body.append(layar);

  let daftar = [];
  let posisi = 0;
  const tampil = (i) => {
    posisi = (i + daftar.length) % daftar.length;
    const d = daftar[posisi];
    const img = $('.layar-foto img', layar);
    img.src = d.src;
    img.alt = d.ket;
    $('.layar-ket', layar).textContent = d.ket;
  };
  const bukaLayar = (items, i = 0, lebar = false) => {
    daftar = items;
    layar.classList.toggle('satu', items.length < 2);
    layar.classList.toggle('lebar', lebar);
    tampil(i);
    layar.showModal();
  };
  $('.tutup', layar).addEventListener('click', () => layar.close());
  $('.kiri', layar).addEventListener('click', () => tampil(posisi - 1));
  $('.kanan', layar).addEventListener('click', () => tampil(posisi + 1));
  layar.addEventListener('click', (e) => { if (!e.target.closest('button')) layar.close(); });
  layar.addEventListener('keydown', (e) => {
    if (daftar.length < 2) return;
    if (e.key === 'ArrowLeft') tampil(posisi - 1);
    if (e.key === 'ArrowRight') tampil(posisi + 1);
  });

  // Tombol dengan data-foto="..." membuka foto. data-grup menyatukan beberapa foto.
  const jadiItem = (el) => ({ src: el.dataset.foto, ket: el.dataset.ket || '' });
  $$('[data-foto]').forEach((el) => {
    el.addEventListener('click', () => {
      const grup = el.dataset.grup ? $$(`[data-grup="${el.dataset.grup}"]`) : [el];
      bukaLayar(grup.map(jadiItem), grup.indexOf(el), el.hasAttribute('data-lebar'));
    });
  });
  $('#semua-karya')?.addEventListener('click', () => bukaLayar($$('[data-grup="karya"]').map(jadiItem)));

  /* ---------- Carousel pengurus ---------- */
  const geser = $('.geser');
  if (geser) {
    const titik = $('.titik');
    const [kiri, kanan] = $$('.geser-btn');
    const sisa = () => geser.scrollWidth - geser.clientWidth;
    const halaman = () => Math.max(1, Math.ceil(geser.scrollWidth / geser.clientWidth - .05));
    const segarkan = () => {
      const n = halaman();
      const aktif = sisa() > 4 ? Math.round((geser.scrollLeft / sisa()) * (n - 1)) : 0;
      $$('button', titik).forEach((b, i) => b.toggleAttribute('aria-current', i === aktif));
      kiri.disabled = geser.scrollLeft < 8;
      kanan.disabled = geser.scrollLeft > sisa() - 8;
    };
    const bangun = () => {
      const n = halaman();
      titik.innerHTML = '';
      for (let i = 0; n > 1 && i < n; i++) {
        const b = document.createElement('button');
        b.setAttribute('aria-label', `Geser ke bagian ${i + 1}`);
        b.addEventListener('click', () => geser.scrollTo({ left: (sisa() * i) / (n - 1), behavior: 'smooth' }));
        titik.append(b);
      }
      segarkan();
    };
    kiri.addEventListener('click', () => geser.scrollBy({ left: -geser.clientWidth * .6, behavior: 'smooth' }));
    kanan.addEventListener('click', () => geser.scrollBy({ left: geser.clientWidth * .6, behavior: 'smooth' }));
    geser.addEventListener('scroll', segarkan, { passive: true });
    addEventListener('resize', bangun);
    bangun();
  }

  /* ---------- Pengumuman: ringkas / lengkap ---------- */
  const umumBtn = $('#semua-pengumuman');
  const bukaUmum = (buka) => {
    $('.umum').classList.toggle('penuh', buka);
    umumBtn.setAttribute('aria-expanded', buka);
    umumBtn.textContent = buka ? 'Ringkas Pengumuman' : 'Lihat Semua Pengumuman';
  };
  umumBtn?.addEventListener('click', () => bukaUmum(!$('.umum').classList.contains('penuh')));

  /* ---------- Anggota: di HP tampil 8 dulu ---------- */
  const anggotaBtn = $('#semua-anggota');
  const bukaAnggota = (buka) => {
    $('.anggota').classList.toggle('penuh', buka);
    anggotaBtn.setAttribute('aria-expanded', buka);
    anggotaBtn.textContent = buka ? 'Ringkas Anggota' : 'Lihat Semua Anggota';
  };
  anggotaBtn?.addEventListener('click', () => bukaAnggota(!$('.anggota').classList.contains('penuh')));

  /* ---------- Galeri roda ----------
     Foto diambil dari <ul id="data-galeri"> di index.html.
     Tambah satu <li> di sana, roda otomatis menyesuaikan. */
  const sumber = $('#data-galeri');
  let keFoto = () => {};
  if (sumber) {
    const foto = $$('li', sumber).map((li) => ({
      kecil: li.dataset.kecil, src: li.dataset.besar, judul: li.textContent.trim(), tanggal: li.dataset.tanggal,
    }));
    const n = foto.length;
    const irisan = Math.max(n, n * Math.ceil(6 / n));   // minimal 6 irisan supaya roda penuh
    const langkah = 360 / irisan;
    const lebarFoto = langkah * .58;
    const celah = .7;
    const ttk = (r, der) => {
      const a = ((der - 90) * Math.PI) / 180;
      return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    };
    const juring = (r1, r2, a, b) => `M${ttk(r1, a)}L${ttk(r2, a)}A${r2} ${r2} 0 0 1 ${ttk(r2, b)}L${ttk(r1, b)}A${r1} ${r1} 0 0 0 ${ttk(r1, a)}Z`;
    const s = lebarFoto / 2;
    const setengah = Math.ceil(496 * Math.sin((s * Math.PI) / 180)) + 4;
    let isi = `<defs>
      <clipPath id="klip"><path d="${juring(150, 496, -s, s)}"/></clipPath>
      <radialGradient id="merah" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="496"><stop offset=".35" stop-color="#ff8a1f"/><stop offset=".72" stop-color="#fd2f48"/><stop offset="1" stop-color="#fb1440"/></radialGradient>
      <linearGradient id="hangat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb1440" stop-opacity=".28"/><stop offset="1" stop-color="#ff8a1f" stop-opacity=".58"/></linearGradient>
      <pattern id="motif" width="150" height="75" patternUnits="userSpaceOnUse"><image href="assets/logo/pattern-v.webp" width="150" height="75" preserveAspectRatio="none"/></pattern>
    </defs>`;
    for (let i = 0; i < irisan; i++) {
      const f = foto[i % n];
      isi += `<g transform="rotate(${i * langkah})">
        <g class="irisan" data-i="${i}" clip-path="url(#klip)">
          <image href="${f.kecil}" x="${-setengah}" y="-496" width="${setengah * 2}" height="346" preserveAspectRatio="xMidYMid slice"/>
          <rect x="${-setengah}" y="-496" width="${setengah * 2}" height="346" fill="url(#hangat)"/>
        </g>
        <path d="${juring(150, 496, s + celah, langkah - s - celah)}" fill="url(#merah)"/>
        <path d="${juring(150, 496, s + celah, langkah - s - celah)}" fill="url(#motif)" opacity=".2"/>
      </g>`;
    }
    const putar = $('.roda-putar');
    putar.innerHTML = isi;

    const img = $('.roda-kartu img');
    const ket = $('.roda-ket');
    const hitung = $('#hitung');
    let aktif = 0;
    let sudut = 0;
    const gambar = () => {
      const f = foto[((aktif % n) + n) % n];
      const baru = img.cloneNode();
      baru.src = f.kecil;
      baru.alt = f.judul;
      $('.roda-kartu img').replaceWith(baru);   // elemen baru supaya animasi muncul terulang
      $('strong', ket).textContent = f.judul;
      $('span', ket).textContent = f.tanggal;
      hitung.firstChild.textContent = ((aktif % n) + n) % n + 1;
      hitung.lastChild.textContent = `/${n}`;
    };
    const maju = (d) => {
      aktif += d;
      sudut -= d * langkah;
      putar.style.rotate = `${sudut}deg`;
      gambar();
    };
    keFoto = (i) => {
      let d = ((i - aktif) % irisan + irisan) % irisan;
      if (d > irisan / 2) d -= irisan;
      if (d) maju(d);
    };
    $('.roda-nav.kiri').addEventListener('click', () => maju(-1));
    $('.roda-nav.kanan').addEventListener('click', () => maju(1));
    putar.addEventListener('click', (e) => {
      const g = e.target.closest('.irisan');
      if (g) keFoto(+g.dataset.i);
    });
    let digeser = false;
    $('.roda-kartu').addEventListener('click', () => {
      if (digeser) return;
      bukaLayar(foto.map((f) => ({ src: f.src, ket: `${f.judul} (${f.tanggal})` })), ((aktif % n) + n) % n);
    });
    // usap kiri/kanan di HP
    const roda = $('.roda');
    let x0 = null;
    roda.addEventListener('pointerdown', (e) => { x0 = e.clientX; digeser = false; });
    addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 45) {
        digeser = true;
        maju(dx < 0 ? 1 : -1);
        setTimeout(() => { digeser = false; }, 50);   // abaikan klik yang ikut terpicu setelah usapan
      }
    });
    addEventListener('pointercancel', () => { x0 = null; });
    gambar();
  }

  /* ---------- Pencarian ----------
     Mencari semua elemen yang punya atribut data-cari="Kategori". */
  const form = $('.cari');
  const input = $('input', form);
  const hasil = $('.hasil');
  if (hasil) {
    const indeks = $$('[data-cari]').map((el) => ({
      el,
      kategori: el.dataset.cari,
      judul: ($('h3, h4, dd, strong', el) || el).textContent.replace(/\s+/g, ' ').trim(),
      teks: `${el.dataset.cari} ${el.textContent} ${el.dataset.tanggal || ''}`.replace(/\s+/g, ' ').toLowerCase(),
    }));
    const cari = () => {
      const kata = input.value.trim().toLowerCase();
      hasil.hidden = !kata;
      hasil.innerHTML = '';
      if (!kata) return;
      const cocok = indeks.filter((x) => kata.split(/\s+/).every((k) => x.teks.includes(k))).slice(0, 8);
      if (!cocok.length) {
        const p = document.createElement('p');
        p.textContent = `Tidak ada hasil untuk "${input.value.trim()}".`;
        hasil.append(p);
      }
      cocok.forEach((x) => {
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = x.judul;
        const k = document.createElement('small');
        const dt = $('dt, small', x.el);
        k.textContent = dt ? `${x.kategori}: ${dt.textContent}` : x.kategori;
        a.append(k);
        a.addEventListener('click', (e) => {
          e.preventDefault();
          hasil.hidden = true;
          let tujuan = x.el;
          if (x.el.closest('#data-galeri')) {
            keFoto($$('#data-galeri li').indexOf(x.el));
            tujuan = $('.roda-kartu');
          }
          if (x.el.closest('.umum')) bukaUmum(true);
          if (x.el.closest('.anggota')) bukaAnggota(true);
          tujuan.scrollIntoView({ block: 'center', inline: 'center' });
          tujuan.classList.remove('sorot');
          void tujuan.offsetWidth;
          tujuan.classList.add('sorot');
        });
        hasil.append(a);
      });
    };
    input.addEventListener('input', cari);
    input.addEventListener('focus', cari);
    form.addEventListener('submit', (e) => { e.preventDefault(); cari(); $('a', hasil)?.click(); });
    form.addEventListener('keydown', (e) => { if (e.key === 'Escape') hasil.hidden = true; });
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) hasil.hidden = true; });

    // datang dari halaman lain: index.html?cari=kata
    const kiriman = new URLSearchParams(location.search).get('cari');
    if (kiriman) { input.value = kiriman; cari(); input.focus({ preventScroll: true }); }
  }
})();
