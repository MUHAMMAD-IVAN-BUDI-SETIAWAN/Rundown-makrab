(() => {
  'use strict';

  /* =========================================================
     DATA ACARA
     Format: [mulai, selesai, judul, ikon, deskripsi]
     ========================================================= */

  const DAYS = {
    1: {
      date: '2027-01-02',
      full: 'Sabtu, 02 Januari 2027',
      theme: 'Side A: Berangkat & Berkumpul',
      items: [
        ['12.00', '14.30', 'Perjalanan Menuju Villa', 'bus', 'Berangkat bersama menuju villa. Cek lagi barang bawaan, kabari panitia kalau menyusul, dan siapkan playlist perjalanan.'],
        ['14.30', '15.00', 'Istirahat dan Preparation', 'luggage', 'Taruh barang, kenali area villa, luruskan kaki sebentar, lalu bersiap untuk sesi permainan.'],
        ['15.00', '17.15', 'Fun Games', 'gamepad-2', 'Permainan kelompok untuk mencairkan suasana. Pakai baju yang nyaman untuk bergerak dan siap-siap kompak.'],
        ['17.15', '20.00', 'Break & Ishoma', 'utensils', 'Waktu istirahat, sholat, dan makan. Manfaatkan juga untuk bersih diri sebelum acara malam.'],
        ['20.00', '22.00', 'Inagurasi', 'award', 'Ajang penampilan akustik dari kelompok kelompok calon anggota'],
        ['22.00', '22.45', 'Sharing Session', 'messages-square', 'Bertukar cerita, pengalaman, kesan, dan harapan bersama demisioner. Semua suara punya tempat.'],
        ['22.45', '23.00', 'Free Time', 'coffee', 'Jeda santai untuk ngobrol dan makan bakaran.'],
        ['23.00', 'Pagi', 'Istirahat', 'moon', 'Waktunya tidur dan mengisi tenaga. Besok pagi mulai pukul 05.00.']
      ]
    },

    2: {
      date: '2027-01-03',
      full: 'Minggu, 03 Januari 2027',
      theme: 'Side B: Bergerak & Meneruskan',
      items: [
        ['05.00', '07.00', 'Sholat & Persiapan Olahraga Pagi', 'moon-star', 'Sholat Subuh, lalu bersiap dengan pakaian dan alas kaki untuk olahraga.'],
        ['07.00', '08.00', 'Olahraga Pagi', 'dumbbell', 'Gerak bareng untuk membangunkan badan. Jangan lupa bawa air minum.'],
        ['08.00', '09.00', 'Bersih-Bersih dan Persiapan Makan', 'sparkles', 'Mandi, rapikan kamar dan area bersama, serta bantu menyiapkan sarapan.'],
        ['09.00', '10.00', 'Sarapan', 'soup', 'Makan pagi bersama sebelum masuk ke agenda organisasi.'],
        ['10.00', '11.30', 'Sertijab dan Plotting Anggota Baru', 'handshake', 'Serah terima jabatan kepengurusan dan penempatan anggota baru di posisinya.'],
        ['11.30', '12.00', 'Sharing Bersama Pengurus Baru', 'users', 'Perkenalan dan obrolan bersama pengurus baru soal rencana serta harapan ke depan.'],
        ['12.00', '12.15', 'Loading Out', 'package', 'Angkut barang dan peralatan, cek kamar, dan pastikan villa bersih tanpa ada yang tertinggal.'],
        ['12.15', 'Selesai', 'Bahagia Pulang', 'house', 'Pulang membawa cerita baru. Hati-hati di jalan dan kabari kalau sudah sampai.']
      ]
    }
  };

  /* =========================================================
     SELECTOR DAN VARIABEL
     ========================================================= */

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const root = document.documentElement;
  const timeline = $('#timeline');
  const panel = $('#panel');
  const progBar = $('#progBar');

  let day = 1;

  const icons = () => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  };

  const pad = (n) => String(n).padStart(2, '0');

  // Waktu acara menggunakan WIB (UTC+7)
  const at = (date, time) =>
    new Date(`${date}T${time.replace('.', ':')}:00+07:00`).getTime();

  function range(dayNumber, itemIndex) {
    const [start, end] = DAYS[dayNumber].items[itemIndex];

    const from = at(DAYS[dayNumber].date, start);

    let to;

    if (end === 'Pagi') {
      to = at(DAYS[2].date, DAYS[2].items[0][0]);
    } else if (end === 'Selesai') {
      to = from + 2 * 3600e3;
    } else {
      to = at(DAYS[dayNumber].date, end);
    }

    return [from, to];
  }

  const liveIndex = (dayNumber) => {
    const now = Date.now();

    return DAYS[dayNumber].items.findIndex((_, index) => {
      const [start, end] = range(dayNumber, index);
      return now >= start && now < end;
    });
  };

  function duration(start, end) {
    if (!end.includes('.')) {
      return end === 'Pagi' ? 'Sampai pagi' : 'Sampai selesai';
    }

    const toMinutes = (time) => {
      const [hours, minutes] = time.split('.').map(Number);
      return hours * 60 + minutes;
    };

    const difference = toMinutes(end) - toMinutes(start);

    const hours = Math.floor(difference / 60);
    const minutes = difference % 60;

    return [
      hours && `${hours} jam`,
      minutes && `${minutes} menit`
    ].filter(Boolean).join(' ');
  }

  const wave = (seed) =>
    Array.from({ length: 36 }, (_, index) =>
      `<i style="height:${20 + Math.round(Math.abs(Math.sin((index + 1) * (seed + 2) * .37)) * 80)}%"></i>`
    ).join('');


  /* =========================================================
     MUSIK LATAR MP3 - TORA MARS
     File MP3 berada satu folder dengan index.html
     ========================================================= */

 /* =====================================================
   MUSIK LATAR - TORA MARS
   ===================================================== */

const music = document.getElementById("bgMusic");
const musicBtn = document.getElementById("musicBtn");
const musicLabel = document.getElementById("musicLabel");
const deck = document.getElementById("deck");

// Mengatur tampilan tombol
function updateMusicDisplay(isPlaying) {

    if (musicBtn) {
        musicBtn.setAttribute(
            "aria-pressed",
            String(isPlaying)
        );
    }

    if (musicLabel) {
        musicLabel.textContent = isPlaying
            ? "Musik On"
            : "Musik Off";
    }

    if (deck) {
        deck.classList.toggle("is-playing", isPlaying);
    }
}

// Tombol musik
if (music && musicBtn) {

    // Kondisi awal
    updateMusicDisplay(false);

    musicBtn.addEventListener("click", async function () {

        try {

            if (music.paused) {
                await music.play();
            } else {
                music.pause();
            }

        } catch (error) {

            console.error("Musik gagal diputar:", error);

        }

    });

    // Saat musik mulai diputar
    music.addEventListener("play", function () {
        updateMusicDisplay(true);
    });

    // Saat musik dihentikan
    music.addEventListener("pause", function () {
        updateMusicDisplay(false);
    });

}

  /* =========================================================
     RENDER RUNDOWN
     ========================================================= */

  function render() {

    if (!timeline || !panel || !progBar) {
      console.error('Elemen rundown tidak ditemukan.');
      return;
    }

    const data = DAYS[day];

    const live = liveIndex(day);

    const total = data.items.length;

    panel.dataset.day = day;

    panel.setAttribute(
      'aria-labelledby',
      `tab${day}`
    );

    $('#dayhead').innerHTML =
      `<strong>DAY 0${day}</strong><p>${data.full}<span>${data.theme} · ${total} agenda</span></p>`;

    timeline.innerHTML = data.items.map(
      ([start, end, title, icon, desc], index) => `

      <li class="item" style="--i:${index}">

        <span class="node" aria-hidden="true">
          ${pad(index + 1)}
        </span>

        <article class="card">

          <h3>

            <button class="card__btn"
              type="button"
              aria-expanded="false"
              aria-controls="more${index}">

              <span class="card__icon">
                <i data-lucide="${icon}"></i>
              </span>

              <span class="card__main">

                <span class="card__time">
                  ${start}–${end}

                  ${index === live
                    ? '<span class="live">SEKARANG</span>'
                    : ''}
                </span>

                <span class="card__title">
                  ${title}
                </span>

                <span class="card__meta">
                  ${duration(start, end)}
                </span>

              </span>

              <i data-lucide="chevron-down" class="chev"></i>

            </button>

          </h3>

          <div class="card__more" id="more${index}">

            <div>

              <div class="card__body">

                <p>${desc}</p>

                <div class="wave" aria-hidden="true">
                  ${wave(index + day)}
                </div>

              </div>

            </div>

          </div>

        </article>

      </li>

    `).join('');

    progBar.setAttribute(
      'aria-valuemax',
      total
    );

    progBar.innerHTML = data.items.map(
      ([start, , title], index) => `

        <button type="button"
          data-i="${index}"
          aria-label="Agenda ${index + 1}: ${title}, ${start}">
        </button>

      `
    ).join('');

    $('#nextDay').innerHTML = day === 1
      ? 'LANJUT KE DAY 02 <i data-lucide="arrow-right"></i>'
      : '<i data-lucide="arrow-left"></i> KEMBALI KE DAY 01';

    icons();

    updateProgress();
  }


  /* =========================================================
     PINDAH HARI
     ========================================================= */

  function setDay(dayNumber) {

    if (dayNumber === day) return;

    day = dayNumber;

    $$('.tab').forEach((tab) => {

      const isActive =
        Number(tab.dataset.day) === dayNumber;

      tab.setAttribute(
        'aria-selected',
        String(isActive)
      );

      tab.tabIndex = isActive ? 0 : -1;

    });

    render();
  }


  /* =========================================================
     PROGRESS RUNDOWN
     ========================================================= */

  function updateProgress() {

    if (!timeline || !progBar) return;

    const items = $$('.item');

    if (!items.length) return;

    const mark = window.innerHeight * .62;

    let current = 0;

    items.forEach((item, index) => {

      if (item.getBoundingClientRect().top < mark) {
        current = index;
      }

    });

    if (
      window.innerHeight + window.scrollY >=
      root.scrollHeight - 4
    ) {

      current = items.length - 1;

    }

    items.forEach((item, index) => {

      item.classList.toggle(
        'on',
        index <= current
      );

    });

    [...progBar.children].forEach((button, index) => {

      button.classList.toggle(
        'on',
        index <= current
      );

    });

    timeline.style.setProperty(
      '--fill',
      `${items[current].offsetTop + 40}px`
    );

    $('#progLabel').textContent =
      `Agenda ${current + 1} dari ${items.length}`;

    progBar.setAttribute(
      'aria-valuenow',
      current + 1
    );

    const live = liveIndex(day);

    $('#progNow').textContent = live >= 0
      ? `Sedang berlangsung: ${DAYS[day].items[live][2]}`
      : DAYS[day].items[current][2];

  }


  /* =========================================================
     COUNTDOWN
     ========================================================= */

  function countdown() {

    const box = $('#countdown');

    if (!box) return;

    const left =
      at(DAYS[1].date, '12.00') - Date.now();

    if (left <= 0) {

      const over =
        Date.now() > range(2, 7)[1];

      box.innerHTML = `<p>${over
        ? 'Terima kasih untuk ceritanya!'
        : 'Makrab sedang berlangsung!'}</p>`;

      return;
    }

    const seconds = Math.floor(left / 1000);

    box.innerHTML = [

      [Math.floor(seconds / 86400), 'hari'],

      [Math.floor(seconds / 3600) % 24, 'jam'],

      [Math.floor(seconds / 60) % 60, 'menit'],

      [seconds % 60, 'detik']

    ].map(([value, label]) =>

      `<div><strong>${pad(value)}</strong><small>${label}</small></div>`

    ).join('');

  }


  /* =========================================================
     DEKORASI EQUALIZER
     ========================================================= */

  $$('.eq[data-bars]').forEach((eq) => {

    eq.innerHTML = Array.from(

      { length: Number(eq.dataset.bars) },

      () =>

        `<i style="
          --t:${(.5 + Math.random() * .8).toFixed(2)}s;
          --d:-${Math.random().toFixed(2)}s;
          --h:${(.3 + Math.random() * .7).toFixed(2)}
        "></i>`

    ).join('');

  });


  /* =========================================================
     RUNNING TEXT
     ========================================================= */

  const words = ['GA BERISIC · GA ASIK']

    .map((word) => `<span>${word} ♪</span>`)

    .join('');

  const marquee = $('#marquee');

  if (marquee) {

    marquee.innerHTML = words.repeat(8);

  }


  /* =========================================================
     EVENT TIMELINE
     ========================================================= */

  if (timeline) {

    timeline.addEventListener('click', (event) => {

      const button = event.target.closest('.card__btn');

      if (!button) return;

      const card = button.closest('.card');

      const open = card.classList.toggle('open');

      button.setAttribute(
        'aria-expanded',
        String(open)
      );

      setTimeout(updateProgress, 380);

    });

  }


  /* =========================================================
     KLIK PROGRESS AGENDA
     ========================================================= */

  if (progBar) {

    progBar.addEventListener('click', (event) => {

      const button = event.target.closest('button');

      if (!button) return;

      const item = $$('.item')[Number(button.dataset.i)];

      if (item) {

        item.scrollIntoView({

          behavior: 'smooth',

          block: 'center'

        });

      }

    });

  }


  /* =========================================================
     TAB HARI
     ========================================================= */

  const tabs = $$('.tab');

  tabs.forEach((tab) => {

    tab.addEventListener('click', () => {

      setDay(Number(tab.dataset.day));

    });

    tab.addEventListener('keydown', (event) => {

      if (
        event.key !== 'ArrowLeft' &&
        event.key !== 'ArrowRight'
      ) return;

      event.preventDefault();

      const other = tabs.find(
        (item) => item !== tab
      );

      if (!other) return;

      setDay(Number(other.dataset.day));

      other.focus();

    });

  });


  /* =========================================================
     TOMBOL NEXT DAY
     ========================================================= */

  const nextDay = $('#nextDay');

  if (nextDay) {

    nextDay.addEventListener('click', () => {

      setDay(day === 1 ? 2 : 1);

      $('.tabs').scrollIntoView({

        behavior: 'smooth'

      });

    });

  }


  /* =========================================================
     NAVIGASI MOBILE
     ========================================================= */

  const nav = $('#nav');

  const burger = $('#burger');

  const menu = (open) => {

    if (!nav || !burger) return;

    nav.classList.toggle(
      'is-open',
      open
    );

    burger.setAttribute(
      'aria-expanded',
      String(open)
    );

    burger.setAttribute(
      'aria-label',
      open ? 'Tutup menu' : 'Buka menu'
    );

  };

  if (nav && burger) {

    burger.addEventListener('click', () => {

      menu(!nav.classList.contains('is-open'));

    });

    document.addEventListener('keydown', (event) => {

      if (event.key === 'Escape') {

        menu(false);

      }

    });

  }


  /* =========================================================
     TAUTAN INTERNAL
     ========================================================= */

  $$('a[href^="#"]').forEach((anchor) => {

    anchor.addEventListener('click', (event) => {

      event.preventDefault();

      menu(false);

      if (anchor.dataset.day) {

        setDay(Number(anchor.dataset.day));

      }

      const id = anchor.getAttribute('href');

      if (id === '#top') {

        window.scrollTo({

          top: 0,

          behavior: 'smooth'

        });

      } else {

        const target = $(id);

        if (target) {

          target.scrollIntoView({

            behavior: 'smooth'

          });

        }

      }

    });

  });


  /* =========================================================
     BACK TO TOP
     ========================================================= */

  const toTop = $('#toTop');

  if (toTop) {

    toTop.addEventListener('click', () => {

      window.scrollTo({

        top: 0,

        behavior: 'smooth'

      });

    });

  }


  /* =========================================================
     SCROLL DAN NAVBAR
     ========================================================= */

  let ticking = false;

  function onScroll() {

    if (ticking) return;

    ticking = true;

    requestAnimationFrame(() => {

      if (nav) {

        nav.classList.toggle(
          'is-solid',
          window.scrollY > 24
        );

      }

      if (toTop) {

        toTop.classList.toggle(
          'show',
          window.scrollY > 500
        );

      }

      updateProgress();

      ticking = false;

    });

  }

  window.addEventListener('scroll', onScroll, {
    passive: true
  });

  window.addEventListener('resize', onScroll);


  /* =========================================================
     SCROLL REVEAL
     ========================================================= */

  if ('IntersectionObserver' in window) {

    const observer = new IntersectionObserver(

      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            entry.target.classList.remove('wait');

            observer.unobserve(entry.target);

          }

        });

      },

      { threshold: .15 }

    );

    $$('.reveal').forEach((element) => {

      if (
        element.getBoundingClientRect().top >
        window.innerHeight
      ) {

        element.classList.add('wait');

        observer.observe(element);

      }

    });

  }


  /* =========================================================
     INISIALISASI WEBSITE
     ========================================================= */

  render();

  icons();

  onScroll();

  countdown();

  // Countdown diperbarui setiap detik
  setInterval(countdown, 1000);

})();