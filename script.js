
(() => {
  'use strict';

  /* DATA RUNDOWN */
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

  /* SELECTOR */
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

  /* WAKTU ACARA WIB */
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

  /* RENDER RUNDOWN */
  function render() {
    const data = DAYS[day];
    const current = liveIndex(day);

    $$('.tab').forEach((tab) => {
      const active = Number(tab.dataset.day) === day;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    panel.dataset.day = day;
    panel.setAttribute('aria-labelledby', `tab${day}`);

    $('#dayhead').innerHTML = `
      <div>
        <strong>DAY 0${day}</strong>
        <p>${data.theme}</p>
        <span>${data.full}</span>
      </div>
    `;

    timeline.innerHTML = data.items.map((item, index) => {
      const [start, end, title, icon, description] = item;
      const active = index === current;

      return `
        <li class="item ${active ? 'on' : ''}" style="--i:${index}">
          <span class="node">${pad(index + 1)}</span>

          <article class="card ${active ? 'open' : ''}">
            <button class="card__btn" type="button"
              aria-expanded="${active}"
              aria-label="Detail ${title}">

              <span class="card__icon">
                <i data-lucide="${icon}"></i>
              </span>

              <span class="card__main">
                <span class="card__time">
                  ${start} – ${end}
                  ${active ? '<span class="live">LIVE</span>' : ''}
                </span>
                <span class="card__title">${title}</span>
                <span class="card__meta">${duration(start, end)}</span>
              </span>

              <i data-lucide="chevron-down" class="chev"></i>
            </button>

            <div class="card__more">
              <div>
                <div class="card__body">
                  <p>${description}</p>
                  <div class="wave">${wave(index + day)}</div>
                </div>
              </div>
            </div>
          </article>
        </li>
      `;
    }).join('');

    const currentLabel = current >= 0
      ? data.items[current][2]
      : 'Menunggu agenda';

    $('#progLabel').textContent =
      `Agenda ${current >= 0 ? current + 1 : 0} dari ${data.items.length}`;

    $('#progNow').textContent = currentLabel;

    progBar.innerHTML = data.items.map((_, index) => `
      <button type="button"
        class="${index <= current ? 'on' : ''}"
        data-index="${index}"
        aria-label="Agenda ${index + 1}">
      </button>
    `).join('');

    progBar.setAttribute('aria-valuemax', data.items.length);
    progBar.setAttribute('aria-valuenow', current + 1);

    $('#nextDay').innerHTML = day === 1
      ? 'LANJUT DAY 02 →'
      : '← KEMBALI DAY 01';

    icons();
  }

  /* EVENT RUNDOWN */
  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      day = Number(tab.dataset.day);
      render();
    });
  });

  $$('.nav__links a[data-day]').forEach((link) => {
    link.addEventListener('click', () => {
      day = Number(link.dataset.day);
      render();
    });
  });

  $('#nextDay').addEventListener('click', () => {
    day = day === 1 ? 2 : 1;
    render();
    $('#rundown').scrollIntoView({ behavior: 'smooth' });
  });

  timeline.addEventListener('click', (event) => {
    const button = event.target.closest('.card__btn');
    if (!button) return;

    const card = button.closest('.card');
    const wasOpen = card.classList.contains('open');

    timeline.querySelectorAll('.card').forEach((item) => {
      item.classList.remove('open');
      item.querySelector('.card__btn').setAttribute('aria-expanded', 'false');
    });

    if (!wasOpen) {
      card.classList.add('open');
      button.setAttribute('aria-expanded', 'true');
    }
  });

  progBar.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-index]');
    if (!button) return;

    const index = Number(button.dataset.index);
    const cards = timeline.querySelectorAll('.card');

    cards.forEach((card, i) => {
      const active = i === index;
      card.classList.toggle('open', active);
      card.querySelector('.card__btn')
        .setAttribute('aria-expanded', String(active));
    });

    $('#progNow').textContent = DAYS[day].items[index][2];
    $('#progLabel').textContent =
      `Agenda ${index + 1} dari ${DAYS[day].items.length}`;
  });

  /* COUNTDOWN */
  function countdown() {
    const target = new Date('2027-01-02T12:00:00+07:00').getTime();
    const difference = target - Date.now();
    const element = $('#countdown');

    if (!element) return;

    if (difference <= 0) {
      element.innerHTML = '<p>MAKRAB DIMULAI!</p>';
      return;
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    element.innerHTML = `
      <div><strong>${pad(days)}</strong><small>HARI</small></div>
      <div><strong>${pad(hours)}</strong><small>JAM</small></div>
      <div><strong>${pad(minutes)}</strong><small>MENIT</small></div>
      <div><strong>${pad(seconds)}</strong><small>DETIK</small></div>
    `;
  }

  /* MUSIK */
  const music = $('#bgMusic');
  const musicBtn = $('#musicBtn');
  const deck = $('#deck');

  musicBtn.addEventListener('click', async () => {
    if (music.paused) {
      try {
        await music.play();
        musicBtn.setAttribute('aria-pressed', 'true');
        $('#musicLabel').textContent = 'Musik On';
        deck.classList.add('is-playing');
        document.body.classList.add('is-playing');
      } catch (error) {
        $('#musicLabel').textContent = 'Gagal memutar';
      }
    } else {
      music.pause();
      musicBtn.setAttribute('aria-pressed', 'false');
      $('#musicLabel').textContent = 'Musik Off';
      deck.classList.remove('is-playing');
      document.body.classList.remove('is-playing');
    }
  });

  /* NAVIGASI MOBILE */
  const nav = $('#nav');
  const burger = $('#burger');
  const navLinks = $('#navLinks');

  burger.addEventListener('click', () => {
    const opened = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(opened));
    burger.setAttribute('aria-label', opened ? 'Tutup menu' : 'Buka menu');
  });

  navLinks.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* MARQUEE */
  const marquee = $('#marquee');

  if (marquee) {
    const text = 'MAKRAB BERISIC 2027 ✦ GAK BERISIC GAK ASIK ✦ ';
    marquee.innerHTML = `<span>${text.repeat(4)}</span><span>${text.repeat(4)}</span>`;
  }

  /* EQUALIZER */
  $$('[data-bars]').forEach((element) => {
    const count = Number(element.dataset.bars);

    element.innerHTML = Array.from({ length: count }, (_, index) => {
      const height = 0.25 + Math.abs(Math.sin(index * .7)) * .75;
      const speed = .5 + Math.abs(Math.sin(index * .3)) * 1.1;
      const delay = -(index * .07);

      return `<i style="--h:${height};--t:${speed}s;--d:${delay}s"></i>`;
    }).join('');
  });

  /* SCROLL */
  function onScroll() {
    const scroll = window.scrollY;

    nav.classList.toggle('is-solid', scroll > 40);
    $('#toTop').classList.toggle('show', scroll > 500);

    const items = $$('.item');

    items.forEach((item) => {
      const rect = item.getBoundingClientRect();

      if (rect.top < window.innerHeight * .7) {
        item.classList.add('on');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  $('#toTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* REVEAL */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('wait');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .15 });

    $$('.reveal').forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight) {
        element.classList.add('wait');
        observer.observe(element);
      }
    });
  }

  /* CHECKLIST PERLENGKAPAN */
  const gearItems = [
    ['Kemeja hitam', 'shirt'],
    ['Jilbab cream (khusus perempuan)', 'shirt'],
    ['Pakaian ganti', 'refresh-cw'],
    ['Jaket atau hoodie', 'thermometer-snowflake'],
    ['Peralatan mandi', 'shower-head'],
    ['Handuk', 'bath'],
    ['Sandal', 'footprints'],
    ['Sepatu', 'footprints'],
    ['Obat-obatan pribadi', 'pill'],
    ['Alat ibadah', 'moon-star'],
    ['Botol minum', 'cup-soda']
  ];

  const gearList = $('#gearList');
  const packCount = $('#packCount');
  const packFill = $('#packFill');
  const packReset = $('#packReset');

  let packed = [];

  try {
    packed = JSON.parse(localStorage.getItem('makrab-packed')) || [];
  } catch (error) {
    packed = [];
  }

  if (gearList && packCount && packFill && packReset) {
    gearList.innerHTML = gearItems.map(([name, icon]) => `
      <li>
        <button class="gear__item" type="button"
          data-name="${name}" aria-pressed="false">

          <span class="card__icon">
            <i data-lucide="${icon}"></i>
          </span>

          <span class="gear__name">
            ${name}
            <small>Wajib</small>
          </span>

          <span class="gear__tick">
            <i data-lucide="check"></i>
          </span>
        </button>
      </li>
    `).join('');

    function updatePack() {
      const buttons = [...gearList.querySelectorAll('.gear__item')];

      buttons.forEach((button) => {
        button.setAttribute(
          'aria-pressed',
          String(packed.includes(button.dataset.name))
        );
      });

      const count = buttons.filter((button) =>
        packed.includes(button.dataset.name)
      ).length;

      packCount.textContent = count === gearItems.length
        ? 'Semua siap. See you at the villa!'
        : `${count} dari ${gearItems.length} sudah dikemas`;

      packFill.style.width = `${count / gearItems.length * 100}%`;

      const bar = packFill.parentElement;
      bar.setAttribute('aria-valuemax', gearItems.length);
      bar.setAttribute('aria-valuenow', count);

      try {
        localStorage.setItem('makrab-packed', JSON.stringify(packed));
      } catch (error) {
        // Checklist tetap berfungsi selama halaman terbuka.
      }

      icons();
    }

    gearList.addEventListener('click', (event) => {
      const button = event.target.closest('.gear__item');
      if (!button) return;

      const name = button.dataset.name;

      packed = packed.includes(name)
        ? packed.filter((item) => item !== name)
        : [...packed, name];

      updatePack();
    });

    packReset.addEventListener('click', () => {
      packed = [];
      updatePack();
    });

    updatePack();
  }

  /* INISIALISASI */
  render();
  icons();
  onScroll();
  countdown();

  setInterval(countdown, 1000);

})();
