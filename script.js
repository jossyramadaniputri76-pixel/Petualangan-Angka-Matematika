// PetualanganAngka - script.js (dipakai oleh wireframe1.html sampai wireframe5.html)
const halaman = location.pathname.match(/wireframe(\d)/)?.[1];
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Data disimpan agar terbawa antarhalaman
let data = { bintang: 128, selesai: [] };
try { Object.assign(data, JSON.parse(localStorage.getItem('angka')) || {}); } catch (e) {}
function simpan() { try { localStorage.setItem('angka', JSON.stringify(data)); } catch (e) {} }

function tombol(teks, kelas, aksi) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tombol ' + kelas;
  b.textContent = teks;
  b.onclick = aksi;
  return b;
}

// 1. Suara (perlu suara Bahasa Indonesia di perangkat)
function dengarkan(teks) {
  if (!('speechSynthesis' in window)) { alert(teks); return; }
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = 'id-ID';
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
$$('section.panel').forEach(p => {
  const materi = p.querySelector('p');
  materi.after(tombol('🔊 Dengarkan', 't-ungu', () => dengarkan(materi.textContent)));
});

// 2. Bintang
function tampilBintang() {
  const el = $('.lencana-bintang');
  if (el) el.textContent = '⭐ Bintang ' + data.bintang;
}
tampilBintang();

// 3. Arena: skor, nyawa, dan waktu
let skor = 120, nyawa = 3, detik = 25;
const arena = $('.arena');
function selesaiArena(pesan) {
  arena.querySelectorAll('.kuis input').forEach(i => i.disabled = true);
  $('#hasilArena').textContent = pesan;
}
if (arena) {
  const bar = arena.querySelector('.bar-arena');
  const waktu = document.createElement('span');
  waktu.className = 'chip waktu';
  waktu.textContent = '⏱ 00:25';
  const hasil = document.createElement('p');
  hasil.id = 'hasilArena';
  bar.append(waktu, tombol('🔄 Main Lagi', 't-oranye', () => location.reload()));
  arena.append(hasil);
  const jam = setInterval(() => {
    if (arena.querySelector('.kuis input.b').checked || nyawa === 0) { clearInterval(jam); return; }
    detik--;
    waktu.textContent = '⏱ 00:' + String(detik).padStart(2, '0');
    if (detik === 0) { clearInterval(jam); selesaiArena('⏰ Waktu habis!'); }
  }, 1000);
}

// 4. Periksa jawaban setiap kuis
$$('.kuis input').forEach(input => input.addEventListener('change', () => {
  const benar = input.classList.contains('b');
  const kode = halaman + '-' + input.name;
  if (benar && !data.selesai.includes(kode)) {
    data.selesai.push(kode);
    data.bintang += 10;
    simpan();
    tampilBintang();
  }
  dengarkan(benar ? 'Benar, hebat!' : 'Belum tepat, coba lagi.');
  if (arena && arena.contains(input)) {
    const angkaSkor = [...arena.querySelectorAll('.chip')].find(c => c.textContent.includes('Skor'));
    if (benar) {
      skor += 20;
      angkaSkor.textContent = 'Skor ' + skor;
      selesaiArena('🎉 Hebat! +20 skor');
    } else {
      nyawa--;
      arena.querySelector('.nyawa').textContent = 'Nyawa ' + ('❤️'.repeat(nyawa) || '💔');
      if (nyawa === 0) selesaiArena('😅 Nyawa habis!');
    }
  }
}));

// 5. Pojok Orang Tua: gerbang, batas waktu, laporan
if (halaman === '5') {
  const a = Math.floor(Math.random() * 6) + 4;
  const b = Math.floor(Math.random() * 6) + 4;
  if (Number(prompt('Khusus orang tua. Berapa ' + a + ' + ' + b + ' ?')) !== a + b) {
    location.replace('wireframe1.html');
  }
  const geser = $('#batas');
  const label = geser.previousElementSibling;
  const atur = () => { label.textContent = 'Batas harian: ' + geser.value + ' menit'; data.batas = geser.value; simpan(); };
  if (data.batas) geser.value = data.batas;
  geser.oninput = atur;
  atur();

  const laporan = () => 'Laporan Raka\nBintang: ' + data.bintang + '\nSoal dijawab benar: ' + data.selesai.length;
  const kolom = $$('#utama .kolom')[1];
  kolom.append(
    tombol('⬇ Unduh Laporan Mingguan', 't-ungu', () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([laporan()], { type: 'text/plain' }));
      link.download = 'laporan-raka.txt';
      link.click();
    }),
    tombol('✉ Kirim ke Guru Kelas', 't-garis', () => {
      location.href = 'mailto:?subject=Laporan Belajar&body=' + encodeURIComponent(laporan());
    })
  );
}