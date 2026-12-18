import {
  TUJUAN_PEMBELAJARAN,
  PERTANYAAN_PEMANTIK,
  MATERI_TABS,
  SIMULASI_SCENARIOS,
  QUIZ_BANK,
  SORT_GAME_ITEMS,
  MEMORY_GAME_PAIRS,
  INITIAL_REFLECTIONS,
} from '../data/learningData';

/**
 * Generates a 100% self-contained single HTML file embedding Tailwind CSS CDN,
 * FontAwesome 6.4.0 CDN, Google Fonts (Fredoka, Nunito, Amiri), Canvas Confetti CDN,
 * Web Audio API synthesizer, all SPA sections, 30 quiz questions, simulations,
 * games (Drag & Drop + Tap fallback), and Google Apps Script Spreadsheet integration.
 */
export function buildStandaloneHtml(): string {
  const embeddedData = JSON.stringify({
    tujuan: TUJUAN_PEMBELAJARAN,
    pemantik: PERTANYAAN_PEMANTIK,
    materi: MATERI_TABS,
    simulasi: SIMULASI_SCENARIOS,
    quiz: QUIZ_BANK,
    sortItems: SORT_GAME_ITEMS,
    memoryPairs: MEMORY_GAME_PAIRS,
    initialReflections: INITIAL_REFLECTIONS,
  });

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sabar dalam Menghadapi Ujian dan Cobaan · PAI Kelas XII SMAN 2 Kuala Mandor B</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cinzel:wght@600;700&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500;1,600&family=Fredoka:wght@500;600;700&family=Great+Vibes&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js"></script>
  <style>
    body { font-family: 'Nunito', sans-serif; background-color: #F8FAFC; color: #1E293B; }
    h1, h2, h3, h4, .font-display { font-family: 'Fredoka', sans-serif; }
    .font-arabic { font-family: 'Amiri', serif; direction: rtl; }
    .bouncy-btn { transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 150ms ease; }
    .bouncy-btn:hover { transform: translateY(-2px); }
    .bouncy-btn:active { transform: translateY(1px) scale(0.98); }
    .perspective-1000 { perspective: 1000px; }
    .transform-style-3d { transform-style: preserve-3d; }
    .backface-hidden { backface-visibility: hidden; }
    .rotate-y-180 { transform: rotateY(180deg); }
    .spa-section { display: none; }
    .spa-section.active { display: block; }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
    <div class="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3 min-w-0">
        <span class="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <i class="fa-solid fa-mosque"></i>
        </span>
        <div class="min-w-0">
          <div class="font-display font-bold text-base sm:text-lg text-slate-900 truncate">Sabar Menghadapi Ujian & Cobaan</div>
          <div class="text-xs font-semibold text-slate-500 truncate">Kelas XII · Pendidikan Agama Islam · SMAN 2 Kuala Mandor B</div>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button id="btn-home" onclick="showSection('home')" class="bouncy-btn px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm whitespace-nowrap">
          <i class="fa-solid fa-house mr-1"></i> Menu Utama
        </button>
        <button id="btn-audio" onclick="toggleAudio()" class="bouncy-btn px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm whitespace-nowrap">
          <i id="audio-icon" class="fa-solid fa-volume-high mr-1"></i> <span id="audio-label">Audio ON</span>
        </button>
      </div>
    </div>
  </header>

  <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8">
    <section id="sec-home" class="spa-section active space-y-6">
      <div class="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12">
        <div class="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
          <div class="text-sm font-bold text-emerald-700">SMAN 2 Kuala Mandor B · Kelas XII · Pendidikan Agama Islam</div>
          <h1 class="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">Sabar dalam Menghadapi Ujian dan Cobaan</h1>
          <p class="text-slate-600 leading-relaxed">Pelajari hakikat sabar, tiga pilar kesabaran, hikmah Qur'ani, simulasi kendali diri, kuis 3 level bersertifikat, games edukatif, hingga papan refleksi kolaboratif.</p>
          <div class="flex flex-wrap gap-3 pt-2">
            <button onclick="showSection('tujuan')" class="bouncy-btn px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
              <i class="fa-solid fa-rocket mr-2"></i>Mulai Belajar
            </button>
            <button onclick="showSection('simulasi')" class="bouncy-btn px-5 py-3.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold">
              <i class="fa-solid fa-sliders mr-2"></i>Simulasi Interaktif
            </button>
          </div>
        </div>
        <div class="lg:col-span-5 bg-emerald-50 p-6 flex items-center justify-center">
          <img src="https://i.ibb.co.com/hFJHmgp2/Desain-tanpa-judul-9.png" alt="Ilustrasi Belajar Sabar PAI XII" class="w-full max-h-72 object-cover rounded-2xl border border-slate-200 bg-white" onerror="this.style.display='none';document.getElementById('hero-svg-fallback').style.display='flex';" />
          <div id="hero-svg-fallback" style="display:none" class="w-full h-64 rounded-2xl bg-gradient-to-br from-emerald-100 to-sky-100 flex-col items-center justify-center p-6 text-center">
            <i class="fa-solid fa-chalkboard-user text-5xl text-emerald-700 mb-3"></i>
            <p class="font-display font-bold text-lg text-slate-800">Pendidikan Agama Islam XII</p>
            <p class="text-sm text-slate-600">Sabar, Ikhlas, Tawakal & Optimis</p>
          </div>
        </div>
      </div>

      <div class="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
        <h2 class="text-xl font-bold text-slate-900 mb-4">Petunjuk Penggunaan Multimedia</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200"><strong>1. Tujuan & Pemantik:</strong> Pahami target belajar & balik kartu pemantik.</div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200"><strong>2. Materi & Simulasi:</strong> Pelajari 4 tab materi & uji responmu di simulasi.</div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200"><strong>3. Kuis & Games:</strong> Mainkan pilah pilar & raih sertifikat kuis 3 level.</div>
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200"><strong>4. Kesimpulan & Refleksi:</strong> Tandai komitmen & kirim sticky note ke Google Sheets.</div>
        </div>
      </div>

      <div id="home-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"></div>
    </section>

    <section id="sec-tujuan" class="spa-section space-y-6">
      <div class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-900">Tujuan Pembelajaran</h2>
          <button onclick="showSection('pemantik')" class="bouncy-btn px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm">Lanjut ke Pemantik <i class="fa-solid fa-arrow-right ml-1"></i></button>
        </div>
        <div id="tujuan-list" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
      </div>
    </section>

    <section id="sec-pemantik" class="spa-section space-y-6">
      <div class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-2xl sm:text-3xl font-bold text-slate-900">Pertanyaan Pemantik & Mindfulness</h2>
            <p class="text-sm text-slate-500">Tarik napas 12 detik, lalu klik kartu untuk membalik dan membuka hikmahnya.</p>
          </div>
          <button onclick="showSection('materi')" class="bouncy-btn px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm">Masuk ke Materi <i class="fa-solid fa-arrow-right ml-1"></i></button>
        </div>
        <div class="p-5 rounded-2xl bg-sky-50 border border-sky-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="font-bold text-sky-900">Latihan Napas & Istighfar (12 Detik)</div>
            <div id="breath-status" class="text-sm text-sky-700">Klik tombol untuk menenangkan pikiran sebelum belajar.</div>
          </div>
          <button onclick="startBreathing()" class="bouncy-btn px-5 py-2.5 rounded-2xl bg-sky-600 text-white font-bold text-sm"><i class="fa-solid fa-lungs mr-2"></i><span id="breath-btn">Mulai Napas (12d)</span></button>
        </div>
        <div id="pemantik-cards" class="grid grid-cols-1 md:grid-cols-2 gap-6"></div>
      </div>
    </section>

    <section id="sec-materi" class="spa-section space-y-6">
      <div class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-900">Materi Belajar Interaktif</h2>
          <button onclick="showSection('simulasi')" class="bouncy-btn px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm">Lanjut ke Simulasi <i class="fa-solid fa-arrow-right ml-1"></i></button>
        </div>
        <div id="materi-tabs" class="flex flex-wrap gap-2 p-1.5 bg-slate-100 rounded-2xl"></div>
        <div id="materi-body" class="space-y-5"></div>
      </div>
    </section>

    <section id="sec-simulasi" class="spa-section space-y-6">
      <div class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-900">Simulator Respon Ujian Hidup</h2>
          <button onclick="showSection('kuis')" class="bouncy-btn px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm">Uji di Kuis <i class="fa-solid fa-arrow-right ml-1"></i></button>
        </div>
        <div id="sim-scenarios" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"></div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div id="sim-stage" class="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4"></div>
          <div class="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <h3 class="font-bold text-lg">Panel Kendali Respon Diri</h3>
            <div>
              <div class="flex justify-between text-sm font-bold mb-1"><span>Kendali Emosi Awal</span><span id="val-emosi">65%</span></div>
              <input id="sl-emosi" type="range" min="0" max="100" value="65" oninput="updateSim()" class="w-full accent-emerald-600" />
            </div>
            <div>
              <div class="flex justify-between text-sm font-bold mb-1"><span>Kadar Ikhlas & Istighfar</span><span id="val-ikhlas">70%</span></div>
              <input id="sl-ikhlas" type="range" min="0" max="100" value="70" oninput="updateSim()" class="w-full accent-sky-600" />
            </div>
            <div>
              <div class="flex justify-between text-sm font-bold mb-1"><span>Komitmen Ikhtiar & Tawakal</span><span id="val-tawakal">75%</span></div>
              <input id="sl-tawakal" type="range" min="0" max="100" value="75" oninput="updateSim()" class="w-full accent-amber-500" />
            </div>
            <div class="grid grid-cols-2 gap-2 pt-2">
              <button onclick="presetSim(20,25,30)" class="bouncy-btn py-2.5 rounded-xl bg-rose-50 text-rose-700 font-bold text-xs border border-rose-200">Respon Reaktif</button>
              <button onclick="presetSim(92,95,90)" class="bouncy-btn py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs">Respon Sabar Aktif</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="sec-kuis" class="spa-section space-y-6">
      <div id="quiz-root" class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm"></div>
    </section>

    <section id="sec-games" class="spa-section space-y-6">
      <div class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-2xl sm:text-3xl font-bold text-slate-900">Games Edukatif Sabar</h2>
          <button onclick="showSection('kesimpulan')" class="bouncy-btn px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm">Lanjut ke Kesimpulan <i class="fa-solid fa-arrow-right ml-1"></i></button>
        </div>
        <div class="flex gap-2 p-1.5 bg-slate-100 rounded-2xl">
          <button onclick="switchGame('sort')" id="tab-sort" class="flex-1 py-2.5 rounded-xl bg-white font-bold text-sm text-indigo-700 shadow-sm">Pilah Pilar Sabar</button>
          <button onclick="switchGame('memory')" id="tab-mem" class="flex-1 py-2.5 rounded-xl font-bold text-sm text-slate-600">Memory Match Dalil</button>
        </div>
        <div id="game-root"></div>
      </div>
    </section>

    <section id="sec-kesimpulan" class="spa-section space-y-6">
      <div id="kesimpulan-root" class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"></div>
    </section>

    <section id="sec-refleksi" class="spa-section space-y-6">
      <div class="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-2xl sm:text-3xl font-bold text-slate-900">Papan Refleksi Kolaboratif</h2>
            <p class="text-sm text-slate-500">Terhubung Google Spreadsheet & Apps Script</p>
          </div>
          <div class="flex items-center gap-2">
            <input id="gas-url-input" type="url" placeholder="Tempel URL Web App Apps Script..." class="px-3 py-2 rounded-xl border border-slate-300 text-xs w-60" />
            <button onclick="saveGasUrl()" class="bouncy-btn px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs">Simpan URL</button>
          </div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onsubmit="submitReflection(event)" class="lg:col-span-5 rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3">
            <h3 class="font-bold text-lg">Tulis Sticky Note</h3>
            <input id="ref-name" type="text" placeholder="Nama (contoh: Shaka / Haflasea)" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm" required />
            <select id="ref-feeling" class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm">
              <option>Tenang & Optimis</option>
              <option>Terinspirasi</option>
              <option>Bersyukur & Ikhlas</option>
              <option>Siap Berjuang</option>
            </select>
            <textarea id="ref-message" rows="3" placeholder="Pesan refleksi dan komitmen sabarmu..." class="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm" required></textarea>
            <button type="submit" class="bouncy-btn w-full py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm">Tempel ke Papan</button>
            <div id="ref-status" class="text-xs font-bold text-emerald-700"></div>
          </form>
          <div id="ref-board" class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4"></div>
        </div>
      </div>
    </section>
  </main>

  <footer class="bg-white border-t border-slate-200 py-5 text-center text-sm font-semibold text-slate-600">
    by Yahya, S.Pd.I. Copyright 2026
  </footer>

  <script>
    const DATA = ${embeddedData};
    let audioOn = true;
    let audioCtx = null;

    function getCtx() {
      if (!audioOn) return null;
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function(){});
      return audioCtx;
    }

    function playTone(freqs, type, dur) {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      freqs.forEach(function(f, i) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        g.gain.setValueAtTime(0.09, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + dur);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + dur + 0.02);
      });
    }

    function toggleAudio() {
      audioOn = !audioOn;
      document.getElementById('audio-label').textContent = audioOn ? 'Audio ON' : 'Audio OFF';
      document.getElementById('audio-icon').className = audioOn ? 'fa-solid fa-volume-high mr-1' : 'fa-solid fa-volume-xmark mr-1';
      document.getElementById('btn-audio').className = 'bouncy-btn px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap ' + (audioOn ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700');
      if (audioOn) playTone([580, 820], 'sine', 0.08);
    }

    function showSection(id) {
      playTone([560], 'sine', 0.07);
      document.querySelectorAll('.spa-section').forEach(function(s){ s.classList.remove('active'); });
      const el = document.getElementById('sec-' + id);
      if (el) el.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const homeMenus = [
      ['tujuan', 'Tujuan Pembelajaran', 'fa-bullseye', 'bg-emerald-50 border-emerald-200'],
      ['pemantik', 'Pertanyaan Pemantik', 'fa-lightbulb', 'bg-amber-50 border-amber-200'],
      ['materi', 'Materi Interaktif', 'fa-book-open', 'bg-sky-50 border-sky-200'],
      ['simulasi', 'Simulasi Ujian Hidup', 'fa-sliders', 'bg-teal-50 border-teal-200'],
      ['kuis', 'Kuis 3 Level', 'fa-trophy', 'bg-rose-50 border-rose-200'],
      ['games', 'Games Edukatif', 'fa-gamepad', 'bg-indigo-50 border-indigo-200'],
      ['kesimpulan', 'Kesimpulan', 'fa-check-double', 'bg-emerald-50 border-emerald-200'],
      ['refleksi', 'Papan Refleksi', 'fa-note-sticky', 'bg-amber-50 border-amber-200'],
    ];
    document.getElementById('home-grid').innerHTML = homeMenus.map(function(m) {
      return '<button onclick="showSection(\\'' + m[0] + '\\')" class="bouncy-btn text-left p-5 rounded-3xl border ' + m[3] + ' flex flex-col gap-3">' +
        '<i class="fa-solid ' + m[2] + ' text-2xl text-slate-800"></i>' +
        '<div class="font-bold text-lg text-slate-900">' + m[1] + '</div></button>';
    }).join('');

    document.getElementById('tujuan-list').innerHTML = DATA.tujuan.map(function(tp) {
      return '<div class="rounded-2xl bg-slate-50 border border-slate-200 p-5">' +
        '<div class="text-xs font-bold text-emerald-700 mb-1">Target ' + tp.number + '</div>' +
        '<h3 class="font-bold text-lg text-slate-900 mb-1">' + tp.title + '</h3>' +
        '<p class="text-sm text-slate-600">' + tp.desc + '</p></div>';
    }).join('');

    let breathTimer = null;
    function startBreathing() {
      playTone([500], 'sine', 0.08);
      if (breathTimer) { clearInterval(breathTimer); breathTimer = null; document.getElementById('breath-btn').textContent = 'Mulai Napas (12d)'; return; }
      let sec = 12;
      breathTimer = setInterval(function() {
        sec--;
        document.getElementById('breath-btn').textContent = 'Jeda (' + sec + 'd)';
        document.getElementById('breath-status').textContent = sec > 8 ? 'Tarik napas perlahan...' : sec > 4 ? 'Tahan sejenak...' : 'Hembuskan sambil istighfar...';
        if (sec <= 0) {
          clearInterval(breathTimer); breathTimer = null;
          playTone([523, 659, 784], 'triangle', 0.2);
          document.getElementById('breath-btn').textContent = 'Ulangi Napas (12d)';
          document.getElementById('breath-status').textContent = 'Pikiran tenang dan siap belajar!';
        }
      }, 1000);
    }

    document.getElementById('pemantik-cards').innerHTML = DATA.pemantik.map(function(c) {
      return '<div class="perspective-1000 cursor-pointer" onclick="playTone([340,600],\\'triangle\\',0.12);this.firstElementChild.classList.toggle(\\'rotate-y-180\\')">' +
        '<div class="relative min-h-[260px] transition-transform duration-500 transform-style-3d">' +
          '<div class="absolute inset-0 backface-hidden rounded-3xl bg-amber-50 border-2 border-amber-200 p-6 flex flex-col justify-between">' +
            '<div><div class="text-xs font-bold text-amber-800 mb-2">' + c.tag + '</div><h3 class="font-bold text-xl mb-2">' + c.frontTitle + '</h3><p class="text-slate-700 text-sm">' + c.frontQuestion + '</p></div>' +
            '<div class="text-xs font-bold text-amber-800">Klik untuk buka hikmah <i class="fa-solid fa-rotate ml-1"></i></div>' +
          '</div>' +
          '<div class="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-emerald-600 text-white p-6 flex flex-col justify-between">' +
            '<div><div class="text-xs font-bold text-emerald-100 mb-2">Sudut Pandang Qur\\'ani</div><h3 class="font-bold text-xl mb-2">' + c.backTitle + '</h3><p class="text-sm text-emerald-50">' + c.backAnswer + '</p></div>' +
            '<div class="text-xs font-semibold text-emerald-100">' + c.dalil + '</div>' +
          '</div></div></div>';
    }).join('');

    let activeMat = DATA.materi[0].id;
    function renderMateri() {
      document.getElementById('materi-tabs').innerHTML = DATA.materi.map(function(t) {
        return '<button onclick="playTone([580],\\'sine\\',0.07);activeMat=\\'' + t.id + '\\';renderMateri()" class="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl font-bold text-sm ' + (t.id===activeMat ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600') + '">' + t.label + '</button>';
      }).join('');
      const tab = DATA.materi.find(function(t){ return t.id === activeMat; });
      let extra = '';
      if (tab.points) extra = '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' + tab.points.map(function(p){ return '<div class="p-4 rounded-2xl border border-slate-200"><h4 class="font-bold mb-1">' + p.heading + '</h4><p class="text-sm text-slate-600">' + p.text + '</p></div>'; }).join('') + '</div>';
      if (tab.pillars) extra = '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' + tab.pillars.map(function(p){ return '<div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200"><div class="text-xs italic text-slate-500">' + p.arabicTerm + '</div><h4 class="font-bold mb-1">' + p.name + '</h4><p class="text-sm mb-2">' + p.desc + '</p><ul class="text-xs space-y-1">' + p.examples.map(function(e){ return '<li>• ' + e + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>';
      if (tab.hikmahList) extra = '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' + tab.hikmahList.map(function(h){ return '<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200"><div class="text-xs font-bold text-amber-800">' + h.ref + '</div><h4 class="font-bold">' + h.title + '</h4><p class="text-sm">' + h.detail + '</p></div>'; }).join('') + '</div>';
      if (tab.formula) extra = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' + tab.formula.map(function(f){ return '<div class="p-4 rounded-2xl bg-sky-50 border border-sky-200"><h4 class="font-bold text-sky-900">' + f.step + '</h4><p class="text-sm">' + f.desc + '</p></div>'; }).join('') + '</div>';
      const dalilBox = tab.arabic ? '<div class="rounded-2xl bg-emerald-900 text-white p-5 space-y-2"><p class="font-arabic text-2xl text-right leading-loose">' + tab.arabic + '</p><p class="text-sm text-emerald-100">' + tab.translation + '</p></div>' : '';
      document.getElementById('materi-body').innerHTML = '<div class="p-5 rounded-2xl bg-slate-50 border border-slate-200"><h3 class="font-bold text-xl mb-1">' + tab.title + '</h3><p class="text-slate-700 text-sm">' + tab.summary + '</p></div>' + extra + dalilBox;
    }
    renderMateri();

    let activeSimId = DATA.simulasi[0].id;
    function renderSimScenarios() {
      document.getElementById('sim-scenarios').innerHTML = DATA.simulasi.map(function(s){
        return '<button onclick="playTone([560],\\'sine\\',0.06);activeSimId=\\'' + s.id + '\\';renderSimScenarios();updateSim()" class="p-4 rounded-2xl border text-left ' + (s.id===activeSimId ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 border-slate-200') + '"><div class="text-xs font-bold opacity-80">' + s.category + '</div><div class="font-bold text-sm mt-1">' + s.title + '</div></button>';
      }).join('');
    }
    function presetSim(a,b,c) {
      document.getElementById('sl-emosi').value = a;
      document.getElementById('sl-ikhlas').value = b;
      document.getElementById('sl-tawakal').value = c;
      playTone(a > 60 ? [523,659,784] : [260,200], 'triangle', 0.15);
      updateSim();
    }
    function updateSim() {
      const a = +document.getElementById('sl-emosi').value;
      const b = +document.getElementById('sl-ikhlas').value;
      const c = +document.getElementById('sl-tawakal').value;
      document.getElementById('val-emosi').textContent = a + '%';
      document.getElementById('val-ikhlas').textContent = b + '%';
      document.getElementById('val-tawakal').textContent = c + '%';
      const avg = Math.round((a+b+c)/3);
      const sc = DATA.simulasi.find(function(s){ return s.id === activeSimId; });
      const status = avg >= 80 ? 'Sabar Aktif & Tangguh' : avg >= 50 ? 'Sabar Bertahap' : 'Reaktif / Rentan Mengeluh';
      const col = avg >= 80 ? '#059669' : avg >= 50 ? '#D97706' : '#E11D48';
      document.getElementById('sim-stage').innerHTML = '<div><div class="text-xs font-bold text-sky-700">' + sc.pillar + '</div><h3 class="font-bold text-xl">' + sc.title + '</h3><p class="text-sm text-slate-700 mt-1">' + sc.situation + '</p></div>' +
        '<div class="p-4 rounded-2xl bg-white border border-slate-200 space-y-2"><div class="flex justify-between font-bold"><span>Indeks Ketenangan Hati</span><span>' + avg + '% (' + status + ')</span></div><div class="w-full h-4 bg-slate-100 rounded-full overflow-hidden"><div style="width:' + avg + '%;background:' + col + '" class="h-full transition-all"></div></div></div>' +
        '<ul class="space-y-1.5 text-sm">' + sc.actionSteps.map(function(st,i){ return '<li class="bg-white p-2.5 rounded-xl border border-slate-200"><strong>' + (i+1) + '.</strong> ' + st + '</li>'; }).join('') + '</ul>';
    }
    renderSimScenarios(); updateSim();

    let qState = { name: '', certNo: '421.3/001/PAI-XII/SMAN2-KMB/2026', principal: '', level: null, idx: 0, score: 0, chosen: null, done: false, showSample: true };
    function buildCertHtml(nameVal, levelLabel, scoreVal, certNoVal, principalVal) {
      const predikat = scoreVal >= 90 ? 'Mumtaz (Sangat Unggul)' : scoreVal >= 70 ? 'Jayyid Jiddan (Baik Sekali)' : 'Terus Bertumbuh';
      const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      const noCert = (certNoVal || '').trim() || '421.3/001/PAI-XII/SMAN2-KMB/2026';
      const kepsek = (principalVal || '').trim() || '( ........................................ )';
      return '<div class="max-w-4xl mx-auto rounded-xl bg-[#0D3B2E] p-2 sm:p-3 shadow-lg">' +
        '<div class="rounded-lg border-2 border-[#C59B27] p-2 sm:p-3" style="background:radial-gradient(circle at 50% 42%,#FFFFFF 0%,#FCF9F2 68%,#F4EEE1 100%)">' +
        '<div class="relative border border-[#C59B27]/45 px-6 py-8 sm:px-12 sm:py-10">' +
          '<div class="text-center space-y-5">' +
          '<div class="text-[11px] font-bold tracking-[0.22em] uppercase text-[#0D3B2E]" style="font-family:\\'Cinzel\\',Georgia,serif">SMAN 2 Kuala Mandor B · Pendidikan Agama Islam</div>' +
          '<h2 class="text-2xl sm:text-4xl font-bold text-[#0A281F] tracking-[0.12em]" style="font-family:\\'Cinzel\\',Georgia,serif">SERTIFIKAT</h2>' +
          '<p class="text-xs sm:text-sm tabular-nums tracking-wide text-slate-600"><span class="font-semibold text-slate-500">Nomor Sertifikat: </span><span class="font-bold text-[#0D3B2E]">' + noCert + '</span></p>' +
          '<div class="mx-auto w-24 h-px bg-[#C59B27]"></div>' +
          '<p class="text-base italic text-slate-600" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">Diberikan dengan penuh kehormatan kepada</p>' +
          '<div class="text-3xl sm:text-5xl font-bold text-[#0D3B2E]" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">' + nameVal + '</div>' +
          '<div class="mx-auto max-w-md h-px bg-[#C59B27]/60"></div>' +
          '<p class="text-sm sm:text-base text-slate-700 max-w-xl mx-auto leading-relaxed" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">Telah menyelesaikan evaluasi pembelajaran Pendidikan Agama Islam materi <strong class="text-[#0D3B2E] font-semibold">Sabar dalam Menghadapi Ujian dan Cobaan</strong></p>' +
          '<div class="border-y border-[#C59B27]/60 py-4 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#C59B27]/40">' +
            '<div class="p-3"><div class="text-[10px] font-bold tracking-[0.18em] uppercase text-slate-500" style="font-family:\\'Cinzel\\',Georgia,serif">Level</div><div class="font-bold text-slate-900 text-lg" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">' + levelLabel + '</div></div>' +
            '<div class="p-3"><div class="text-[10px] font-bold tracking-[0.18em] uppercase text-slate-500" style="font-family:\\'Cinzel\\',Georgia,serif">Skor Capaian</div><div class="text-3xl font-bold text-[#0D3B2E]" style="font-family:\\'Cinzel\\',Georgia,serif">' + scoreVal + ' / 100</div></div>' +
            '<div class="p-3"><div class="text-[10px] font-bold tracking-[0.18em] uppercase text-slate-500" style="font-family:\\'Cinzel\\',Georgia,serif">Predikat</div><div class="font-bold text-[#9A6E12] text-lg" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">' + predikat + '</div></div>' +
          '</div>' +
          '<p class="text-base text-slate-700 italic max-w-xl mx-auto" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">“Terus jaga semangat sabar, ikhlas, tawakal, dan pantang menyerah dalam setiap ujian kehidupan.”</p>' +
          '<div class="pt-4 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-end gap-6 text-xs">' +
            '<div class="text-center md:justify-self-start"><div class="text-xs text-slate-600 md:whitespace-nowrap">Mengetahui,</div><div class="text-xs font-semibold text-slate-700 mt-0.5 md:whitespace-nowrap">Kepala SMAN 2 Kuala Mandor B</div><div class="text-lg font-bold text-slate-900 mt-9 md:whitespace-nowrap" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">' + kepsek + '</div></div>' +
            '<div class="mx-auto w-20 h-20 rounded-full border-2 border-[#8A630D] bg-amber-100 flex flex-col items-center justify-center font-bold text-[#0D3B2E]" style="font-family:\\'Cinzel\\',Georgia,serif"><span>PAI XII</span><span class="text-[8px] font-sans">TERUJI</span></div>' +
            '<div class="text-center md:justify-self-end"><div class="text-xs text-slate-600 md:whitespace-nowrap">Kuala Mandor B, ' + tgl + '</div><div class="text-xs font-semibold text-slate-700 mt-0.5 md:whitespace-nowrap">Guru Pengampu Pendidikan Agama Islam</div><div class="text-lg font-bold text-slate-900 mt-9 md:whitespace-nowrap" style="font-family:\\'Cormorant Garamond\\',Georgia,serif">Yahya, S.Pd.I.</div></div>' +
          '</div>' +
        '</div></div></div></div>';
    }
    function renderQuiz() {
      const root = document.getElementById('quiz-root');
      if (!qState.level) {
        root.innerHTML = '<h2 class="text-2xl font-bold mb-4">Kuis Interaktif 3 Level (10 Soal/Level)</h2>' +
          '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">' +
          '<input id="q-name-in" type="text" value="' + qState.name + '" oninput="qState.name=this.value" placeholder="Masukkan Nama Lengkap untuk Sertifikat..." class="w-full px-4 py-3 rounded-xl border border-slate-300 font-semibold" />' +
          '<input id="q-cert-in" type="text" value="' + qState.certNo + '" oninput="qState.certNo=this.value" placeholder="Nomor Sertifikat..." class="w-full px-4 py-3 rounded-xl border border-slate-300 font-semibold tabular-nums" />' +
          '<input id="q-kepsek-in" type="text" value="' + qState.principal + '" oninput="qState.principal=this.value" placeholder="Nama Kepala Sekolah (Opsional)..." class="w-full px-4 py-3 rounded-xl border border-slate-300 font-semibold" /></div>' +
          '<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">' +
          '<button onclick="startQuiz(\\'mudah\\')" class="bouncy-btn p-6 rounded-3xl bg-emerald-50 border-2 border-emerald-200 text-left"><div class="font-bold text-xl">Level Mudah</div><p class="text-sm text-slate-600 mt-1">10 Soal Konsep & Dalil</p></button>' +
          '<button onclick="startQuiz(\\'sedang\\')" class="bouncy-btn p-6 rounded-3xl bg-sky-50 border-2 border-sky-200 text-left"><div class="font-bold text-xl">Level Sedang</div><p class="text-sm text-slate-600 mt-1">10 Soal Analisis & Hikmah</p></button>' +
          '<button onclick="startQuiz(\\'sulit\\')" class="bouncy-btn p-6 rounded-3xl bg-amber-50 border-2 border-amber-200 text-left"><div class="font-bold text-xl">Level Sulit</div><p class="text-sm text-slate-600 mt-1">10 Soal Studi Kasus HOTS</p></button></div>' +
          '<div class="pt-4 border-t border-slate-100 flex justify-between items-center mb-4"><span class="font-bold text-sm text-slate-700">Pratinjau Desain Sertifikat</span><button onclick="qState.showSample=!qState.showSample;renderQuiz()" class="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">' + (qState.showSample?'Sembunyikan Contoh':'Lihat Contoh Sertifikat') + '</button></div>' +
          (qState.showSample ? buildCertHtml(qState.name.trim() || 'Shaka Pratama', 'LEVEL 3: SULIT', 90, qState.certNo, qState.principal) : '');
        return;
      }
      const list = DATA.quiz[qState.level];
      if (qState.done) {
        root.innerHTML = buildCertHtml(qState.name, qState.level.toUpperCase(), qState.score, qState.certNo, qState.principal) +
          '<div class="flex justify-center gap-3 pt-5"><button onclick="qState.level=null;renderQuiz()" class="bouncy-btn px-5 py-2.5 rounded-xl bg-slate-200 font-bold text-sm">Ganti Level</button><button onclick="showSection(\\'games\\')" class="bouncy-btn px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">Lanjut Games</button></div>';
        return;
      }
      const q = list[qState.idx];
      root.innerHTML = '<div class="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-slate-100 mb-4"><div class="font-bold">Level ' + qState.level.toUpperCase() + ' · Soal ' + (qState.idx+1) + '/' + list.length + ' · Skor: ' + qState.score + '</div><button onclick="qState.level=null;renderQuiz()" class="px-4 py-2 rounded-xl bg-slate-100 font-bold text-xs">Keluar / Ganti Level</button></div>' +
        '<h3 class="font-bold text-lg mb-4">' + q.question + '</h3>' +
        '<div class="space-y-2.5">' + q.options.map(function(opt, i){
          let cls = 'bg-slate-50 border-slate-200';
          if (qState.chosen !== null) {
            if (i === q.correctIndex) cls = 'bg-emerald-50 border-emerald-500';
            else if (i === qState.chosen) cls = 'bg-rose-50 border-rose-500';
          }
          return '<button ' + (qState.chosen!==null?'disabled':'') + ' onclick="answerQuiz(' + i + ')" class="w-full text-left p-4 rounded-2xl border-2 font-semibold ' + cls + '">' + ['A','B','C','D'][i] + '. ' + opt + '</button>';
        }).join('') + '</div>' +
        (qState.chosen!==null ? '<div class="mt-4 p-4 rounded-2xl ' + (qState.chosen===q.correctIndex?'bg-emerald-50 border border-emerald-300':'bg-rose-50 border border-rose-300') + ' space-y-3"><p class="text-sm"><strong>Keterangan Penjelasan:</strong> ' + q.optionFeedback[qState.chosen] + '</p><button onclick="nextQuiz()" class="bouncy-btn px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm">' + (qState.idx+1<list.length?'Soal Selanjutnya':'Lihat Sertifikat') + '</button></div>' : '');
    }
    function startQuiz(lvl) {
      if (!qState.name.trim()) { playTone([240,180],'sawtooth',0.12); return; }
      playTone([560],'sine',0.07);
      qState = { name: qState.name, certNo: qState.certNo, principal: qState.principal, level: lvl, idx: 0, score: 0, chosen: null, done: false, showSample: qState.showSample };
      renderQuiz();
    }
    function answerQuiz(i) {
      qState.chosen = i;
      const q = DATA.quiz[qState.level][qState.idx];
      if (i === q.correctIndex) { qState.score += 10; playTone([523,659,784],'triangle',0.2); }
      else { playTone([260,200],'sawtooth',0.14); }
      renderQuiz();
    }
    function nextQuiz() {
      const list = DATA.quiz[qState.level];
      if (qState.idx + 1 < list.length) { qState.idx++; qState.chosen = null; }
      else { qState.done = true; playTone([523,659,784,1046],'triangle',0.28); if (window.confetti) confetti({ particleCount: 100, spread: 75 }); }
      renderQuiz();
    }
    renderQuiz();

    let gMode = 'sort', gPlaced = {}, gSel = null, gMsg = '';
    let memOpen = [], memMatched = [];
    const memDeck = DATA.memoryPairs.flatMap(function(p){ return [{uid:p.id+'a',pid:p.id,txt:p.term},{uid:p.id+'b',pid:p.id,txt:p.match}]; }).sort(function(a,b){ return a.txt.length-b.txt.length; });
    function switchGame(m) {
      gMode = m;
      document.getElementById('tab-sort').className = 'flex-1 py-2.5 rounded-xl font-bold text-sm ' + (m==='sort'?'bg-white text-indigo-700 shadow-sm':'text-slate-600');
      document.getElementById('tab-mem').className = 'flex-1 py-2.5 rounded-xl font-bold text-sm ' + (m==='memory'?'bg-white text-indigo-700 shadow-sm':'text-slate-600');
      renderGames();
    }
    function renderGames() {
      const root = document.getElementById('game-root');
      if (gMode === 'sort') {
        const rem = DATA.sortItems.filter(function(x){ return !gPlaced[x.id]; });
        root.innerHTML = '<div class="space-y-4"><div class="p-3 rounded-xl bg-indigo-50 text-xs font-bold text-indigo-900 flex justify-between items-center"><span>Seret kartu atau Klik kartu lalu klik kotak kategori (Touchscreen friendly).</span><button onclick="gPlaced={};gSel=null;gMsg=\\'\\';renderGames()" class="px-3 py-1 bg-white rounded-lg border">Reset</button></div>' +
          (gMsg ? '<div class="p-3 rounded-xl bg-slate-100 text-sm font-bold">' + gMsg + '</div>' : '') +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">' + rem.map(function(it){ return '<div draggable="true" ondragstart="gSel=\\'' + it.id + '\\'" onclick="gSel=\\'' + it.id + '\\';renderGames()" class="p-3.5 rounded-2xl border-2 cursor-pointer text-sm font-bold ' + (gSel===it.id?'bg-indigo-600 text-white border-indigo-600':'bg-slate-50 border-slate-200') + '">' + it.text + '</div>'; }).join('') + '</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' + [['taat','Sabar dalam Ketaatan'],['maksiat','Sabar Menjauhi Maksiat'],['musibah','Sabar Menghadapi Musibah']].map(function(z){
            return '<div ondragover="event.preventDefault()" ondrop="dropSort(\\'' + z[0] + '\\')" onclick="dropSort(\\'' + z[0] + '\\')" class="p-4 rounded-2xl border-2 border-dashed border-slate-300 min-h-[140px] bg-slate-50 cursor-pointer space-y-2"><div class="font-bold text-sm">' + z[1] + '</div>' + DATA.sortItems.filter(function(x){ return gPlaced[x.id]===z[0]; }).map(function(x){ return '<div class="p-2 bg-white rounded-xl border text-xs font-bold">' + x.text + '</div>'; }).join('') + '</div>';
          }).join('') + '</div></div>';
      } else {
        root.innerHTML = '<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">' + memDeck.map(function(c){
          const rev = memOpen.includes(c.uid) || memMatched.includes(c.pid);
          return '<button onclick="flipMem(\\'' + c.uid + '\\',\\'' + c.pid + '\\')" class="p-4 rounded-2xl border-2 min-h-[100px] font-bold text-xs ' + (rev?'bg-emerald-50 border-emerald-400 text-slate-900':'bg-slate-800 text-white') + '">' + (rev?c.txt:'Buka Kartu') + '</button>';
        }).join('') + '</div>';
      }
    }
    function dropSort(cat) {
      if (!gSel) return;
      const item = DATA.sortItems.find(function(x){ return x.id === gSel; });
      if (!item) return;
      if (item.category === cat) {
        gPlaced[item.id] = cat; gSel = null; gMsg = 'Benar! ' + item.explanation;
        playTone([523,659,784],'triangle',0.2);
        if (Object.keys(gPlaced).length === DATA.sortItems.length && window.confetti) confetti({ particleCount: 90, spread: 75 });
      } else {
        gMsg = 'Belum tepat, periksa lagi kategori sikap tersebut!';
        playTone([250,190],'sawtooth',0.14);
      }
      renderGames();
    }
    function flipMem(uid, pid) {
      if (memOpen.length >= 2 || memOpen.includes(uid) || memMatched.includes(pid)) return;
      memOpen.push(uid); renderGames();
      if (memOpen.length === 2) {
        const a = memDeck.find(function(c){ return c.uid === memOpen[0]; });
        const b = memDeck.find(function(c){ return c.uid === memOpen[1]; });
        if (a.pid === b.pid) {
          memMatched.push(pid); memOpen = []; playTone([523,784],'triangle',0.2);
          if (memMatched.length === DATA.memoryPairs.length && window.confetti) confetti({ particleCount: 90, spread: 75 });
          renderGames();
        } else {
          setTimeout(function(){ memOpen = []; renderGames(); }, 700);
        }
      }
    }
    renderGames();

    document.getElementById('kesimpulan-root').innerHTML = '<div class="flex flex-wrap justify-between items-center gap-3"><h2 class="text-2xl sm:text-3xl font-bold">Kesimpulan Pembelajaran</h2><button onclick="showSection(\\'refleksi\\')" class="bouncy-btn px-5 py-2.5 rounded-2xl bg-amber-500 text-white font-bold text-sm">Ke Papan Refleksi <i class="fa-solid fa-arrow-right ml-1"></i></button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
      DATA.tujuan.map(function(tp){ return '<div class="p-4 rounded-2xl bg-slate-50 border border-slate-200"><strong>' + tp.number + '. ' + tp.title + ':</strong> <span class="text-sm text-slate-600">' + tp.desc + '</span></div>'; }).join('') + '</div>';

    let reflections = JSON.parse(localStorage.getItem('pai_sabar_notes') || 'null') || DATA.initialReflections;
    let gasUrl = localStorage.getItem('pai_sabar_gas') || '';
    document.getElementById('gas-url-input').value = gasUrl;

    function renderNotes() {
      document.getElementById('ref-board').innerHTML = reflections.map(function(n){
        return '<div class="p-4 rounded-2xl border bg-amber-50 border-amber-200 space-y-2"><div class="flex justify-between text-xs font-bold text-amber-800"><span>' + n.feeling + '</span><span>' + n.timestamp + '</span></div><p class="text-sm">"' + n.message + '"</p><div class="text-xs font-bold pt-2 border-t border-amber-200">' + n.name + '</div></div>';
      }).join('');
    }
    function saveGasUrl() {
      gasUrl = document.getElementById('gas-url-input').value.trim();
      localStorage.setItem('pai_sabar_gas', gasUrl);
      document.getElementById('ref-status').textContent = gasUrl ? 'URL Apps Script disimpan!' : 'Mode lokal aktif.';
    }
    async function submitReflection(e) {
      e.preventDefault();
      const note = {
        id: 'n-' + Date.now(),
        name: document.getElementById('ref-name').value.trim(),
        feeling: document.getElementById('ref-feeling').value,
        message: document.getElementById('ref-message').value.trim(),
        color: 'emerald',
        timestamp: 'Hari ini'
      };
      reflections.unshift(note);
      localStorage.setItem('pai_sabar_notes', JSON.stringify(reflections));
      playTone([523,659,784],'triangle',0.2);
      if (gasUrl) {
        try { await fetch(gasUrl, { method:'POST', mode:'no-cors', headers:{'Content-Type':'application/json'}, body:JSON.stringify(note) }); } catch (err) {}
      }
      e.target.reset();
      document.getElementById('ref-status').textContent = 'Sticky note berhasil ditempel!';
      renderNotes();
    }
    renderNotes();
  </script>
</body>
</html>`;
}
