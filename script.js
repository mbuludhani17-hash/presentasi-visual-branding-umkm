document.addEventListener('DOMContentLoaded', () => {
      /* -------------------------------------------------------------------
         0. FONT SCALE TOGGLE (NORMAL 'A' VS PROJECTOR MODE 'A+' +15%)
         ------------------------------------------------------------------- */
      const btnFontNormal = document.getElementById('btn-font-normal');
      const btnFontLarge = document.getElementById('btn-font-large');

      btnFontNormal.addEventListener('click', () => {
        document.documentElement.classList.remove('projector-mode');
        btnFontNormal.className = 'px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold bg-espresso text-white transition cursor-pointer';
        btnFontLarge.className = 'px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold text-espresso hover:bg-slate-200 transition cursor-pointer';
      });

      btnFontLarge.addEventListener('click', () => {
        document.documentElement.classList.add('projector-mode');
        btnFontLarge.className = 'px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold bg-terracotta text-white transition cursor-pointer';
        btnFontNormal.className = 'px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold text-espresso hover:bg-slate-200 transition cursor-pointer';
      });

      /* -------------------------------------------------------------------
         1. CORE SLIDE DECK NAVIGATION ENGINE
         ------------------------------------------------------------------- */
      const slides = Array.from(document.querySelectorAll('.slide'));
      const totalSlides = slides.length;
      let currentSlide = 1;

      const topProgressBar = document.getElementById('top-progress-bar');
      const headerEraLabel = document.getElementById('header-era-label');
      const slideCounterBadge = document.getElementById('slide-counter-badge');
      const footerSlideTitle = document.getElementById('footer-slide-title');
      const bottomDotsContainer = document.getElementById('bottom-dots-container');
      const speakerNotesContent = document.getElementById('speaker-notes-content');

      const btnPrev = document.getElementById('btn-prev-slide');
      const btnNext = document.getElementById('btn-next-slide');
      const btnStartDeck = document.getElementById('btn-start-deck');
      const btnHomeLogo = document.getElementById('btn-home-logo');
      const overviewGrid = document.getElementById('overview-grid');

      slides.forEach((slideEl, idx) => {
        const slideNum = idx + 1;
        const title = slideEl.dataset.title || `Slide ${slideNum}`;
        const era = slideEl.dataset.era || '';

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.ariaLabel = `Ke Slide ${slideNum}: ${title}`;
        dot.title = `${slideNum}. ${title}`;
        dot.className = 'slide-dot w-2.5 h-2.5 rounded-full bg-slate-300 hover:bg-slate-400 transition-all cursor-pointer';
        dot.addEventListener('click', () => goToSlide(slideNum));
        bottomDotsContainer.appendChild(dot);

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'overview-card p-4 rounded-xl bg-creamBg hover:bg-amber-50 border border-slate-200 text-left transition flex flex-col justify-between gap-2 cursor-pointer';
        card.innerHTML = `
          <div class="flex items-center justify-between w-full">
            <span class="px-2.5 py-0.5 rounded bg-amber-100 text-terracotta text-xs font-bold">SLIDE ${String(slideNum).padStart(2, '0')}</span>
            <span class="text-xs font-semibold text-emeraldSage">${era}</span>
          </div>
          <div class="font-bold text-espresso text-sm sm:text-base leading-snug">${title}</div>
        `;
        card.addEventListener('click', () => {
          goToSlide(slideNum);
          closeOverview();
        });
        overviewGrid.appendChild(card);
      });

      const dots = Array.from(document.querySelectorAll('.slide-dot'));
      const overviewCards = Array.from(document.querySelectorAll('.overview-card'));

      function goToSlide(targetNum) {
        if (targetNum < 1 || targetNum > totalSlides) return;
        currentSlide = targetNum;

        slides.forEach((slideEl, idx) => {
          const num = idx + 1;
          slideEl.classList.remove('active', 'prev-slide');
          if (num === currentSlide) {
            slideEl.classList.add('active');
            slideEl.scrollTop = 0;
          } else if (num < currentSlide) {
            slideEl.classList.add('prev-slide');
          }
        });

        const activeSlideEl = slides[currentSlide - 1];
        const title = activeSlideEl.dataset.title || '';
        const era = activeSlideEl.dataset.era || '';
        const notes = activeSlideEl.dataset.notes || 'Tidak ada catatan khusus untuk slide ini.';

        const pct = (currentSlide / totalSlides) * 100;
        topProgressBar.style.width = `${pct}%`;
        headerEraLabel.textContent = `Slide ${String(currentSlide).padStart(2, '0')} • ${era}`;
        slideCounterBadge.textContent = `${currentSlide} / ${totalSlides}`;
        footerSlideTitle.textContent = title;
        speakerNotesContent.textContent = notes;

        btnPrev.disabled = currentSlide === 1;
        btnNext.disabled = currentSlide === totalSlides;

        dots.forEach((d, idx) => {
          if (idx + 1 === currentSlide) {
            d.className = 'slide-dot w-6 h-2.5 rounded-full bg-terracotta transition-all cursor-pointer';
          } else {
            d.className = 'slide-dot w-2.5 h-2.5 rounded-full bg-slate-300 hover:bg-slate-400 transition-all cursor-pointer';
          }
        });

        overviewCards.forEach((c, idx) => {
          if (idx + 1 === currentSlide) {
            c.classList.add('border-terracotta', 'bg-amber-50');
          } else {
            c.classList.remove('border-terracotta', 'bg-amber-50');
          }
        });
      }

      goToSlide(1);

      btnPrev.addEventListener('click', () => goToSlide(currentSlide - 1));
      btnNext.addEventListener('click', () => goToSlide(currentSlide + 1));
      btnStartDeck.addEventListener('click', () => goToSlide(2));
      btnHomeLogo.addEventListener('click', () => goToSlide(1));

      // Slide 2 Roadmap Jump Buttons
      document.querySelectorAll('.roadmap-jump-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = Number(btn.dataset.jump);
          if (target) goToSlide(target);
        });
      });

      /* -------------------------------------------------------------------
         2. KEYBOARD, TOUCH SWIPE, OVERVIEW & FULLSCREEN CONTROLS
         ------------------------------------------------------------------- */
      const overviewModal = document.getElementById('overview-modal');
      const btnToggleOverview = document.getElementById('btn-toggle-overview');
      const btnCloseOverview = document.getElementById('btn-close-overview');

      const speakerNotesDrawer = document.getElementById('speaker-notes-drawer');
      const btnToggleNotes = document.getElementById('btn-toggle-notes');
      const btnCloseNotes = document.getElementById('btn-close-notes');
      const btnFullscreen = document.getElementById('btn-fullscreen');

      function openOverview() {
        overviewModal.classList.remove('hidden');
        overviewModal.classList.add('flex');
      }
      function closeOverview() {
        overviewModal.classList.add('hidden');
        overviewModal.classList.remove('flex');
      }

      btnToggleOverview.addEventListener('click', () => {
        if (overviewModal.classList.contains('hidden')) openOverview();
        else closeOverview();
      });
      btnCloseOverview.addEventListener('click', closeOverview);
      overviewModal.addEventListener('click', (e) => {
        if (e.target === overviewModal) closeOverview();
      });

      btnToggleNotes.addEventListener('click', () => {
        speakerNotesDrawer.classList.toggle('hidden');
      });
      btnCloseNotes.addEventListener('click', () => {
        speakerNotesDrawer.classList.add('hidden');
      });

      function toggleFullscreen() {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      }
      btnFullscreen.addEventListener('click', toggleFullscreen);

      document.addEventListener('keydown', (e) => {
        if (document.activeElement && document.activeElement.isContentEditable) return;

        if (!overviewModal.classList.contains('hidden')) {
          if (e.key === 'Escape') closeOverview();
          return;
        }

        if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && document.activeElement.tagName !== 'BUTTON')) {
          e.preventDefault();
          goToSlide(currentSlide + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          goToSlide(currentSlide - 1);
        } else if (e.key === 'Home') {
          e.preventDefault();
          goToSlide(1);
        } else if (e.key === 'End') {
          e.preventDefault();
          goToSlide(totalSlides);
        } else if (e.key.toLowerCase() === 'n') {
          speakerNotesDrawer.classList.toggle('hidden');
        } else if (e.key.toLowerCase() === 'f') {
          toggleFullscreen();
        } else if (e.key === 'Escape') {
          openOverview();
        }
      });

      let touchStartX = 0;
      let touchStartY = 0;
      const deckViewport = document.getElementById('deck-viewport');

      deckViewport.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      }, { passive: true });

      deckViewport.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        const dy = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goToSlide(currentSlide + 1);
          else goToSlide(currentSlide - 1);
        }
      }, { passive: true });

      /* -------------------------------------------------------------------
         3. SLIDE 4: 4 PILLARS OF VISUAL IDENTITY INTERACTIVE SELECTOR
         ------------------------------------------------------------------- */
      const pillarsData = [
        {
          badge: 'PILAR 01 • LOGO MEREK',
          title: 'Logo yang Jelas, Bukan Lukisan Rumit',
          desc: 'Logo UMKM harus tetap terbaca jelas saat dijadikan foto profil Instagram yang bulat dan kecil (ukuran 110×110 piksel) maupun saat dicetak hitam-putih pada stiker kemasan atau struk kasir.',
          example: 'Daripada menggambar 5 objek sekaligus dalam satu logo kedai roti, gunakan ikon 1 gandum sederhana + nama merek dengan huruf tebal yang mudah dibaca dari jarak 3 meter.'
        },
        {
          badge: 'PILAR 02 • ATURAN WARNA 60-30-10',
          title: 'Komposisi Warna Seimbang (60% Dominan, 30% Sekunder, 10% Aksen)',
          desc: 'Gunakan 60% warna netral lembut sebagai latar (misalnya krem atau putih hangat), 30% warna karakter merek utama, dan 10% warna kontras khusus untuk tombol beli atau label diskon.',
          example: 'Usaha minuman sehat memakai 60% latar putih bersih, 30% hijau daun sage pada judul/kemasan, dan 10% oranye segar pada tombol "Pesan Sekarang".'
        },
        {
          badge: 'PILAR 03 • TIPOGRAFI (MAKSIMAL 2 FONT)',
          title: 'Pasangan 1 Huruf Judul & 1 Huruf Isi yang Mudah Dibaca',
          desc: 'Terlalu banyak jenis huruf dalam satu poster membuat desain terlihat tidak profesional. Cukup padukan 1 font tegas untuk judul utama dan 1 font bersih untuk penjelasan harga/deskripsi.',
          example: 'Hindari tulisan sambung (script) yang terlalu tipis untuk informasi penting seperti nomor WhatsApp, alamat toko, atau daftar harga menu.'
        },
        {
          badge: 'PILAR 04 • GAYA FOTO & GRAFIS',
          title: 'Konsistensi Pencahayaan & Suasana (Mood) di Setiap Postingan',
          desc: 'Saat calon pembeli membuka profil Instagram toko, susunan 9 foto teratas harus terasa seragam dalam hal pencahayaan, sudut pengambilan gambar, dan bingkai grafisnya.',
          example: 'Selalu foto produk kerajinan tangan di atas meja kayu terang dekat cahaya jendela pagi agar warna asli produk terlihat jujur dan serasi.'
        }
      ];

      const pillarCards = document.querySelectorAll('.pillar-card');
      pillarCards.forEach((card) => {
        card.addEventListener('click', () => {
          const idx = Number(card.dataset.pillar);
          pillarCards.forEach((c) => {
            c.className = 'pillar-card p-4 sm:p-5 rounded-2xl bg-white hover:bg-amber-50 border border-slate-200 text-espresso text-left transition flex flex-col justify-between gap-2 cursor-pointer';
          });
          card.className = 'pillar-card p-4 sm:p-5 rounded-2xl bg-terracotta text-white text-left shadow-md transition flex flex-col justify-between gap-2 cursor-pointer';

          const info = pillarsData[idx];
          document.getElementById('pillar-detail-badge').textContent = info.badge;
          document.getElementById('pillar-detail-title').textContent = info.title;
          document.getElementById('pillar-detail-desc').textContent = info.desc;
          document.getElementById('pillar-detail-example').textContent = info.example;
        });
      });

      /* -------------------------------------------------------------------
         4. SLIDE 5: LIVE STOREFRONT COLOR & TYPOGRAPHY MOOD TESTER
         ------------------------------------------------------------------- */
      const moodConfigs = {
        warm: {
          bg: '#FFFBEB',
          border: '#D97706',
          text: '#1E293B',
          tagBg: '#FEF3C7',
          tagText: '#B45309',
          tag: 'KEDAI ROTI & KOPI LOKAL',
          fontInfo: 'Font: Bulat & Bersahabat',
          headline: 'Roti Hangat Setiap Pagi, Teman Ngopi di Kampus',
          subtext: 'Dipanggang fresh setiap hari dengan bahan pilihan tanpa pengawet buatan.',
          ctaBg: '#D97706',
          ctaText: 'Pesan Paket Sarapan →',
          psych: 'Kesan: Akrab, nyaman, & menggugah selera'
        },
        elegant: {
          bg: '#1E293B',
          border: '#D97706',
          text: '#FAF9F6',
          tagBg: '#334155',
          tagText: '#FBBF24',
          tag: 'PARFUM & FASHION LOKAL',
          fontInfo: 'Font: Tegas & Berkelas',
          headline: 'Aroma Khas yang Meninggalkan Kesan Tak Terlupakan',
          subtext: 'Racikan wangi tahan hingga 8 jam dengan botol minimalis elegan.',
          ctaBg: '#D97706',
          ctaText: 'Lihat Koleksi Eksklusif →',
          psych: 'Kesan: Mewah, dewasa, & bernilai tinggi'
        },
        fresh: {
          bg: '#ECFDF5',
          border: '#059669',
          text: '#1E293B',
          tagBg: '#D1FAE5',
          tagText: '#047857',
          tag: 'MINUMAN HERBAL & SKINCARE',
          fontInfo: 'Font: Bersih & Lapang',
          headline: 'Segar Alami dari Bahan Organik Pilihan Petani Lokal',
          subtext: 'Tanpa pemanis buatan, menjaga tubuh tetap bugar sepanjang hari.',
          ctaBg: '#059669',
          ctaText: 'Coba Varian Segar →',
          psych: 'Kesan: Sehat, higienis, & menenangkan'
        },
        energetic: {
          bg: '#FFF7ED',
          border: '#EA580C',
          text: '#1E293B',
          tagBg: '#FFEDD5',
          tagText: '#C2410C',
          tag: 'CAMILAN PEDAS & FLASH SALE',
          fontInfo: 'Font: Tebal & Dinamis',
          headline: 'Pedas Gurih Bikin Nagih — Paket Rame-Rame Hemat 30%!',
          subtext: 'Khusus pemesanan hari ini gratis ongkir ke seluruh area kampus.',
          ctaBg: '#EA580C',
          ctaText: 'Klaim Promo Sekarang →',
          psych: 'Kesan: Seru, cepat, & memicu aksi segera'
        }
      };

      const moodBtns = document.querySelectorAll('.mood-btn');
      const storefrontBanner = document.getElementById('storefront-banner');

      moodBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const moodKey = btn.dataset.mood;
          moodBtns.forEach((b) => {
            b.className = 'mood-btn px-3 py-2 rounded-xl text-xs font-bold bg-creamBg text-espresso border border-slate-300 hover:bg-slate-200/60 transition cursor-pointer';
          });
          btn.className = 'mood-btn px-3 py-2 rounded-xl text-xs font-bold bg-terracotta text-white transition cursor-pointer';

          const cfg = moodConfigs[moodKey];
          storefrontBanner.style.backgroundColor = cfg.bg;
          storefrontBanner.style.borderColor = cfg.border;
          storefrontBanner.style.color = cfg.text;

          const storeTag = document.getElementById('store-tag');
          storeTag.style.backgroundColor = cfg.tagBg;
          storeTag.style.color = cfg.tagText;
          storeTag.textContent = cfg.tag;

          document.getElementById('store-font-info').textContent = cfg.fontInfo;
          document.getElementById('store-headline').textContent = cfg.headline;
          document.getElementById('store-subtext').textContent = cfg.subtext;

          const storeCta = document.getElementById('store-cta');
          storeCta.style.backgroundColor = cfg.ctaBg;
          storeCta.textContent = cfg.ctaText;

          document.getElementById('store-psychology').textContent = cfg.psych;
        });
      });

      /* -------------------------------------------------------------------
         5. SLIDE 6: INTERACTIVE #1 — BRAND MAKEOVER (BEFORE VS AFTER)
         ------------------------------------------------------------------- */
      const btnMakeoverBefore = document.getElementById('btn-makeover-before');
      const btnMakeoverAfter = document.getElementById('btn-makeover-after');
      const cardBefore = document.getElementById('makeover-card-before');
      const cardAfter = document.getElementById('makeover-card-after');

      const hotspotExplanations = [
        {
          title: '1. Kontras Warna & Ruang Napas (Whitespace)',
          before: 'Masalah Sebelum: Tabrakan warna neon (kuning-hijau-merah-biru) membuat mata lelah dan terkesan murahan.',
          after: 'Solusi Sesudah: Menggunakan latar krem bersih dengan 2 warna merek utama (Terracotta & Sage) sehingga produk terlihat higienis dan terpercaya.'
        },
        {
          title: '2. Hierarki Teks & Keterbacaan Harga',
          before: 'Masalah Sebelum: Semua tulisan memakai huruf kapital penuh (ALL CAPS) tanpa jarak sehingga harga dan info promo bertumpuk sulit dibaca.',
          after: 'Solusi Sesudah: Judul manfaat produk dibuat paling besar, diikuti sub-judul varian, lalu kotak harga khusus dengan ukuran angka yang jelas.'
        },
        {
          title: '3. Ajakan Bertindak (Call-to-Action) yang Jelas',
          before: 'Masalah Sebelum: Nomor kontak terselip di tengah kalimat panjang tanpa arah yang jelas harus klik ke mana.',
          after: 'Solusi Sesudah: Disediakan tombol aksi berwarna kontras ("Pesan via WhatsApp / Shopee") yang langsung memandu langkah pembeli.'
        }
      ];

      function setMakeoverMode(mode) {
        if (mode === 'before') {
          btnMakeoverBefore.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-rose-600 text-white transition cursor-pointer';
          btnMakeoverAfter.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold text-espresso hover:bg-slate-100 transition cursor-pointer';
          cardBefore.classList.remove('hidden');
          cardAfter.classList.add('hidden');
        } else {
          btnMakeoverAfter.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold bg-emeraldSage text-white transition cursor-pointer';
          btnMakeoverBefore.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold text-espresso hover:bg-slate-100 transition cursor-pointer';
          cardAfter.classList.remove('hidden');
          cardBefore.classList.add('hidden');
        }
      }

      btnMakeoverBefore.addEventListener('click', () => setMakeoverMode('before'));
      btnMakeoverAfter.addEventListener('click', () => setMakeoverMode('after'));

      function selectHotspot(idx) {
        const info = hotspotExplanations[idx];
        if (!info) return;
        document.getElementById('hotspot-title').textContent = info.title;
        document.getElementById('hotspot-before-text').innerHTML = `<strong>${info.before.split(':')[0]}:</strong>${info.before.split(':').slice(1).join(':')}`;
        document.getElementById('hotspot-after-text').innerHTML = `<strong>${info.after.split(':')[0]}:</strong>${info.after.split(':').slice(1).join(':')}`;

        document.querySelectorAll('.hotspot-tab').forEach((tab, i) => {
          if (i === idx) {
            tab.className = 'hotspot-tab px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-terracotta text-white cursor-pointer';
          } else {
            tab.className = 'hotspot-tab px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-creamBg text-espresso border border-slate-300 cursor-pointer';
          }
        });
      }

      document.querySelectorAll('[data-hotspot]').forEach((el) => {
        el.addEventListener('click', () => selectHotspot(Number(el.dataset.hotspot)));
      });

      /* -------------------------------------------------------------------
         6. SLIDE 8: INTERACTIVE #2 — TARGET AUDIENCE SIMULATOR
         ------------------------------------------------------------------- */
      const personaData = {
        mahasiswa: {
          activeClass: 'persona-btn p-4 rounded-2xl bg-terracotta text-white text-left shadow-md transition cursor-pointer',
          style: 'Cerah, Dinamis, & Penuh Energi (Oranye Hangat + Kuning Krem)',
          format: 'TikTok / IG Reels 15 Detik + Stiker Harga Coret',
          hook: '"Tanggal tua pengen ngemil enak tapi dompet tipis? Paket Bertiga cuma Rp 10 ribuan per orang!"',
          reason: 'Alasan Efektif: Mahasiswa sangat peka terhadap harga patungan (bundling) dan visual yang kasual serta tidak kaku.'
        },
        pekerja: {
          activeClass: 'persona-btn p-4 rounded-2xl bg-espresso text-white text-left shadow-md transition cursor-pointer',
          style: 'Minimalis, Rapi, & Profesional (Putih Bersih + Charcoal + Aksen Amber)',
          format: 'IG Story Satu Klik & Katalog GoFood / GrabFood Siap Pesan',
          hook: '"Butuh makan siang enak tanpa ribet antre? Siap kirim dalam 20 menit langsung ke lobby kantor!"',
          reason: 'Alasan Efektif: Pekerja kantoran mengutamakan kecepatan pengiriman, kemasan anti-tumpah, dan informasi yang langsung ke inti.'
        },
        keluarga: {
          activeClass: 'persona-btn p-4 rounded-2xl bg-emeraldSage text-white text-left shadow-md transition cursor-pointer',
          style: 'Lembut, Bersih, & Menenangkan (Hijau Sage + Krem Hangat)',
          format: 'Carousel Edukasi Bahan Alami + Testimoni Foto Keluarga',
          hook: '"Camilan sehat bebas pengawet untuk bekal sekolah anak dan teman teh sore keluarga di rumah."',
          reason: 'Alasan Efektif: Orang tua sangat memperhatikan kebersihan dapur, izin edar (P-IRT/Halal), dan keamanan bahan bagi anak.'
        }
      };

      const personaBtns = document.querySelectorAll('.persona-btn');
      personaBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.persona;
          personaBtns.forEach((b) => {
            b.className = 'persona-btn p-4 rounded-2xl bg-white hover:bg-amber-50 border border-slate-200 text-espresso text-left transition cursor-pointer';
          });
          btn.className = personaData[key].activeClass;

          const info = personaData[key];
          document.getElementById('persona-visual-style').textContent = info.style;
          document.getElementById('persona-format').textContent = info.format;
          document.getElementById('persona-hook').textContent = info.hook;
          document.getElementById('persona-reason').innerHTML = `<strong>${info.reason.split(':')[0]}:</strong>${info.reason.split(':').slice(1).join(':')}`;
        });
      });

      /* -------------------------------------------------------------------
         7. SLIDE 13: INTERACTIVE #3 — 4-QUESTION PRACTICAL QUIZ
         ------------------------------------------------------------------- */
      const quizQuestions = [
        {
          question: '1. Dalam aturan komposisi warna 60-30-10 untuk desain konten UMKM, porsi 10% sebaiknya digunakan untuk bagian apa?',
          options: [
            'Warna latar belakang utama seluruh poster',
            'Tombol ajakan beli (Call-to-Action) atau label promo agar langsung menarik perhatian',
            'Teks syarat dan ketentuan berukuran kecil',
            'Watermark transparan di pojok gambar'
          ],
          correctIndex: 1,
          explanation: 'Benar! Porsi 10% adalah warna aksen paling kontras yang sengaja dipakai untuk mengarahkan mata pembeli ke tombol beli atau info promo utama.'
        },
        {
          question: '2. Mengapa sebuah UMKM sebaiknya membatasi penggunaan jenis huruf (tipografi) maksimal 2 font saja dalam satu desain?',
          options: [
            'Karena aplikasi desain gratis hanya menyediakan 2 font',
            'Agar tampilan terlihat rapi, konsisten, dan pesan utama cepat terbaca dalam 3 detik',
            'Supaya ukuran file gambar menjadi lebih kecil dari 10 KB',
            'Agar pembeli tidak bisa menyalin teks di poster'
          ],
          correctIndex: 1,
          explanation: 'Tepat sekali! Kombinasi 1 font tegas untuk judul dan 1 font bersih untuk isi menciptakan hierarki visual yang nyaman dipandang.'
        },
        {
          question: '3. Konten video pendek 15 detik yang memperlihatkan proses menuang saus cokelat lumer (ASMR) termasuk tahap apa dalam Funnel Konten UMKM?',
          options: [
            'Awareness (menarik perhatian calon pembeli baru)',
            'Closing (penagihan pembayaran)',
            'Kebijakan pengembalian barang',
            'Laporan keuangan bulanan'
          ],
          correctIndex: 0,
          explanation: 'Akurat! Visual yang menggugah rasa penasaran di 3 detik pertama sangat efektif untuk tahap Awareness guna menjangkau audiens baru.'
        },
        {
          question: '4. Pelajaran visual utama apa yang dapat kita tiru dari studi kasus HMNS Perfume di Slide 11?',
          options: [
            'Menggunakan warna neon mencolok agar terlihat dari jauh',
            'Menuliskan seluruh daftar bahan kimia di bagian depan botol',
            'Kemasan minimalis, pencahayaan foto sesuai mood aroma, dan storytelling yang kuat',
            'Mengganti logo setiap minggu mengikuti tren'
          ],
          correctIndex: 2,
          explanation: 'Luar biasa! Karena aroma tidak bisa dicium lewat layar HP, HMNS menerjemahkan karakter wangi ke dalam visual minimalis dan cerita emosional.'
        }
      ];

      let currentQuizIdx = 0;
      let quizScore = 0;
      let quizAnswered = false;

      const quizScoreDisplay = document.getElementById('quiz-score-display');
      const quizProgressLabel = document.getElementById('quiz-progress-label');
      const quizQuestionText = document.getElementById('quiz-question-text');
      const quizOptionsContainer = document.getElementById('quiz-options-container');
      const quizFeedbackBox = document.getElementById('quiz-feedback-box');
      const btnQuizNext = document.getElementById('btn-quiz-next');
      const btnQuizRestart = document.getElementById('btn-quiz-restart');

      function renderQuizQuestion() {
        quizAnswered = false;
        btnQuizNext.disabled = true;
        quizFeedbackBox.classList.add('hidden');

        const q = quizQuestions[currentQuizIdx];
        quizProgressLabel.textContent = `Soal ${currentQuizIdx + 1} dari ${quizQuestions.length}`;
        quizQuestionText.textContent = q.question;
        btnQuizNext.textContent = currentQuizIdx === quizQuestions.length - 1 ? 'Lihat Hasil Akhir' : 'Soal Berikutnya →';

        quizOptionsContainer.innerHTML = '';
        q.options.forEach((optText, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'w-full text-left p-4 rounded-xl bg-creamBg hover:bg-amber-50 border border-slate-200 text-sm sm:text-base text-espresso flex items-center gap-3.5 transition cursor-pointer';
          btn.innerHTML = `
            <span class="w-8 h-8 rounded-lg bg-white border border-slate-300 font-bold text-sm flex items-center justify-center shrink-0 text-terracotta">
              ${String.fromCharCode(65 + idx)}
            </span>
            <span>${optText}</span>
          `;
          btn.addEventListener('click', () => handleQuizAnswer(idx));
          quizOptionsContainer.appendChild(btn);
        });
      }

      function handleQuizAnswer(selectedIdx) {
        if (quizAnswered) return;
        quizAnswered = true;
        btnQuizNext.disabled = false;

        const q = quizQuestions[currentQuizIdx];
        const allOptionBtns = Array.from(quizOptionsContainer.children);

        allOptionBtns.forEach((b, idx) => {
          b.disabled = true;
          b.classList.remove('hover:bg-amber-50');
          if (idx === q.correctIndex) {
            b.className = 'w-full text-left p-4 rounded-xl bg-emerald-100 border-2 border-emeraldSage text-sm sm:text-base text-espresso flex items-center gap-3.5 font-bold';
          } else if (idx === selectedIdx && selectedIdx !== q.correctIndex) {
            b.className = 'w-full text-left p-4 rounded-xl bg-rose-100 border-2 border-rose-500 text-sm sm:text-base text-rose-900 flex items-center gap-3.5';
          } else {
            b.classList.add('opacity-50');
          }
        });

        if (selectedIdx === q.correctIndex) {
          quizScore++;
          quizScoreDisplay.textContent = `${quizScore} / ${quizQuestions.length}`;
          quizFeedbackBox.className = 'p-4 rounded-xl bg-emerald-50 border border-emeraldSage text-emerald-950 text-sm sm:text-base leading-relaxed';
          quizFeedbackBox.innerHTML = `<strong class="text-emeraldSage">✓ Jawaban Tepat!</strong> ${q.explanation}`;
        } else {
          quizFeedbackBox.className = 'p-4 rounded-xl bg-amber-50 border border-terracotta text-espresso text-sm sm:text-base leading-relaxed';
          quizFeedbackBox.innerHTML = `<strong class="text-terracotta">! Belum Tepat.</strong> ${q.explanation}`;
        }
        quizFeedbackBox.classList.remove('hidden');
      }

      btnQuizNext.addEventListener('click', () => {
        if (currentQuizIdx < quizQuestions.length - 1) {
          currentQuizIdx++;
          renderQuizQuestion();
        } else {
          quizProgressLabel.textContent = 'Kuis Selesai!';
          quizQuestionText.textContent = `Skor Akhir Kamu: ${quizScore} dari ${quizQuestions.length} Soal Benar`;
          quizOptionsContainer.innerHTML = `
            <div class="p-5 rounded-xl bg-creamBg border border-emeraldSage/50 text-base text-espresso">
              ${quizScore === 4
                ? 'Sempurna! Kamu sudah siap menerapkan strategi Visual Branding & Konten Digital untuk mengangkat merek UMKM.'
                : 'Bagus sekali! Kamu sudah memahami konsep utamanya. Klik "Ulangi Kuis" jika ingin berlatih lagi.'}
            </div>
          `;
          quizFeedbackBox.classList.add('hidden');
          btnQuizNext.disabled = true;
        }
      });

      btnQuizRestart.addEventListener('click', () => {
        currentQuizIdx = 0;
        quizScore = 0;
        quizScoreDisplay.textContent = `0 / ${quizQuestions.length}`;
        renderQuizQuestion();
      });

      renderQuizQuestion();

      /* -------------------------------------------------------------------
         8. SLIDE 14: COPY REFERENCES TO CLIPBOARD (IFRAME-SAFE)
         ------------------------------------------------------------------- */
      const btnCopyAllRefs = document.getElementById('btn-copy-all-refs');
      const copyToast = document.getElementById('copy-toast');

      btnCopyAllRefs.addEventListener('click', () => {
        const allCitations = [
          '1. Wheeler, A. (2017). Designing Brand Identity: An Essential Guide for the Whole Branding Team (5th ed.). John Wiley & Sons.',
          '2. Keller, K. L., & Swaminathan, V. (2020). Strategic Brand Management: Building, Measuring, and Managing Brand Equity (5th ed.). Pearson.',
          '3. Norman, D. A. (2013). The Design of Everyday Things (Revised & Expanded ed.). Basic Books.',
          '4. Nielsen Norman Group (NN/g). Visual Hierarchy, E-Commerce Product Page UX, and Social Proof Guidelines.'
        ].join('\n');

        const tempInput = document.createElement('textarea');
        tempInput.value = allCitations;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          document.execCommand('copy');
          copyToast.classList.remove('hidden');
          setTimeout(() => copyToast.classList.add('hidden'), 2600);
        } catch (err) {
          // Silent fallback
        }
        document.body.removeChild(tempInput);
      });
    });
