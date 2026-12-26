/* ==========================================================================
   İstanbul Kırım Derneği — İnteraktif Modüller (Saf Vanilla ES6)
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.IKD_DATA || { arsiv: [], board: [], branches: [], videos: [], tuzuk: [] };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function escHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  /* ---------- Sticky Header Shadow ---------- */
  const header = $('.site-header');
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });

  /* ---------- Mobile Drawer ---------- */
  const drawer = $('#mobileDrawer');
  const openMenuBtn = $('#openMenuBtn');
  const closeMenuBtn = $('#closeMenuBtn');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (openMenuBtn) openMenuBtn.setAttribute('aria-expanded', String(open));
  }
  if (openMenuBtn) openMenuBtn.addEventListener('click', () => setDrawer(true));
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => setDrawer(false));
  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    $$('a', drawer).forEach((a) => a.addEventListener('click', () => setDrawer(false)));
  }

  /* ---------- Generic Modal Engine ---------- */
  const modal = $('#siteModal');
  const modalDialog = $('#modalDialog');
  const modalTitle = $('#modalTitle');
  const modalBody = $('#modalBody');
  const modalClose = $('#modalClose');

  function openModal(title, html, isVideo = false) {
    if (!modal) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalDialog.classList.toggle('video-dialog', isVideo);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modalBody.innerHTML = '';
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      setDrawer(false);
    }
  });

  function openVideoModal(videoId, title, speaker) {
    const safeId = encodeURIComponent(videoId);
    const embedUrl = `https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0`;
    const ytUrl = `https://www.youtube.com/watch?v=${safeId}`;
    openModal(
      title,
      `
      <div class="video-embed-wrap">
        <iframe src="${embedUrl}" title="${escHtml(title)}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:16px;">
        <div style="font-size:0.9rem;color:rgba(255,255,255,0.78);">${escHtml(speaker || 'İstanbul Kırım Derneği YouTube Arşivi')}</div>
        <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">YouTube'da İzle ↗</a>
      </div>
      `,
      true
    );
  }

  // Wire standalone video triggers (announcements, Ant Etkenmen)
  $$('[data-video-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openVideoModal(btn.dataset.videoId, btn.dataset.videoTitle || 'Video', btn.dataset.videoSpeaker || '');
    });
  });

  /* ---------- YouTube Talks Grid ---------- */
  const videoGrid = $('#videoGrid');
  let activeVideoCat = 'all';

  function renderVideos() {
    if (!videoGrid) return;
    const list = activeVideoCat === 'all'
      ? DATA.videos
      : DATA.videos.filter((v) => v.cat === activeVideoCat);

    videoGrid.innerHTML = list.map((v) => `
      <button type="button" class="video-card" data-play-video="${escHtml(v.id)}" data-play-title="${escHtml(v.title)}" data-play-speaker="${escHtml(v.speaker)}">
        <div class="video-thumb">
          <img src="https://i.ytimg.com/vi/${escHtml(v.id)}/hqdefault.jpg" alt="${escHtml(v.title)}" />
          <div class="play-badge" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
          </div>
          <span class="duration-tag">${escHtml(v.duration)}</span>
        </div>
        <div class="video-info">
          <span class="video-speaker">${escHtml(v.speaker)}</span>
          <h3 class="video-title">${escHtml(v.title)}</h3>
          <span class="video-meta">${escHtml(v.date)} · Cuma Söyleşisi / Etkinlik</span>
        </div>
      </button>
    `).join('');

    $$('[data-play-video]', videoGrid).forEach((card) => {
      card.addEventListener('click', () => {
        openVideoModal(card.dataset.playVideo, card.dataset.playTitle, card.dataset.playSpeaker);
      });
    });
  }

  $$('#videoFilters .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#videoFilters .pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeVideoCat = btn.dataset.cat;
      renderVideos();
    });
  });
  renderVideos();

  /* ---------- Kültür Evi Tabs ---------- */
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      $$('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      $$('.tab-panel').forEach((panel) => {
        panel.classList.toggle('active', panel.id === 'tab-' + target);
      });
    });
  });

  // Poster Zoom trigger
  const posterZoomBtn = $('#openPosterBtn');
  if (posterZoomBtn) {
    posterZoomBtn.addEventListener('click', () => {
      openModal(
        'Bahçesaray Halk Oyunları Kursu Afişi',
        `<div style="text-align:center;">
          <img src="assets/img/halk_oyunlari_afis.jpg" alt="Halk Oyunları Kursu Afişi" style="max-height:72vh;margin:0 auto;border-radius:10px;box-shadow:0 10px 26px rgba(0,0,0,0.16);" />
        </div>`
      );
    });
  }

  /* ---------- Bahçesaray Magazine Archive ---------- */
  const archiveBody = $('#archiveBody');
  const archiveSearch = $('#archiveSearch');
  const archiveCount = $('#archiveCount');
  const archiveToggleBtn = $('#archiveToggleBtn');
  let archiveDecade = 'all';
  let archiveExpanded = false;

  function renderArchive() {
    if (!archiveBody) return;
    const q = (archiveSearch?.value || '').trim().toLowerCase();
    const filtered = DATA.arsiv.filter((item) => {
      const matchQ = !q || item.sayi.toLowerCase().includes(q) || item.donem.toLowerCase().includes(q);
      let matchDec = true;
      if (archiveDecade === '2010') matchDec = item.yil >= 2010;
      else if (archiveDecade === '2000') matchDec = item.yil >= 2000 && item.yil <= 2009;
      else if (archiveDecade === '1990') matchDec = item.yil > 0 && item.yil <= 1999;
      return matchQ && matchDec;
    });

    const limit = archiveExpanded || q ? filtered.length : 10;
    const visible = filtered.slice(0, limit);

    if (archiveCount) {
      archiveCount.textContent = `${filtered.length} sayı bulundu (gösterilen: ${visible.length})`;
    }

    if (!visible.length) {
      archiveBody.innerHTML = `<tr><td colspan="3" style="text-align:center;color:var(--ink-500);padding:24px;">Aramanıza uygun dergi sayısı bulunamadı.</td></tr>`;
    } else {
      archiveBody.innerHTML = visible.map((item) => `
        <tr>
          <td><span class="issue-num">Sayı ${escHtml(item.sayi)}</span></td>
          <td><strong>${escHtml(item.donem)}</strong></td>
          <td>
            ${item.oku
              ? `<div class="archive-links">
                   <a class="btn btn-outline btn-sm" href="${escHtml(item.oku)}" target="_blank" rel="noopener noreferrer">Oku ↗</a>
                   <a class="btn btn-primary btn-sm" href="${escHtml(item.indir)}" target="_blank" rel="noopener noreferrer">PDF İndir</a>
                 </div>`
              : `<span style="font-size:0.82rem;color:var(--ink-500);">Arşivde eksik · <a href="#iletisim">Katkıda bulunun</a></span>`
            }
          </td>
        </tr>
      `).join('');
    }

    if (archiveToggleBtn) {
      if (q || filtered.length <= 10) {
        archiveToggleBtn.style.display = 'none';
      } else {
        archiveToggleBtn.style.display = 'inline-flex';
        archiveToggleBtn.textContent = archiveExpanded
          ? 'İlk 10 Sayıya Daralt'
          : `Tüm ${filtered.length} Sayıyı Göster`;
      }
    }
  }

  if (archiveSearch) archiveSearch.addEventListener('input', renderArchive);
  $$('#archiveFilters .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#archiveFilters .pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      archiveDecade = btn.dataset.decade;
      archiveExpanded = false;
      renderArchive();
    });
  });
  if (archiveToggleBtn) {
    archiveToggleBtn.addEventListener('click', () => {
      archiveExpanded = !archiveExpanded;
      renderArchive();
    });
  }
  renderArchive();

  /* ---------- Bahçesaray Künye Modal ---------- */
  const kunyeBtn = $('#openKunyeBtn');
  if (kunyeBtn) {
    kunyeBtn.addEventListener('click', () => {
      openModal(
        'Bahçesaray Dergisi — Yayın Künyesi (ISSN 1304-7744)',
        `
        <div style="display:grid;gap:12px;font-size:0.93rem;">
          <div><strong>Yayın Sahibi:</strong> Kırım Türkleri Kültür ve Yardımlaşma Derneği İstanbul Şubesi Adına Celâl İçten</div>
          <div><strong>Yazı İşleri Müdürü:</strong> Seher Türedi</div>
          <div><strong>Editörler:</strong> A. Emre Türedi · Ergun Sevimsoy</div>
          <div><strong>Görsel Tasarım ve Röportaj:</strong> Zehra İpek Özbay · Uğur Mertol · Simge Türedi</div>
          <div><strong>Tashih:</strong> Aydil Erol</div>
          <div><strong>Yazışma Adresi:</strong> Molla Gürani Mah. Akkoyunlu Sk. No:52, Dr. Ahmed İhsan Kırımlı Kültür Evi, Çapa – Fatih / İstanbul</div>
          <div><strong>İletişim:</strong> +90 (212) 534 92 31 · <a href="mailto:info@istanbulkirim.org">info@istanbulkirim.org</a> · <a href="https://istanbulkirim.org" target="_blank" rel="noopener">istanbulkirim.org</a></div>
          <div style="background:var(--cream-50);padding:12px;border-radius:10px;font-size:0.84rem;color:var(--ink-500);">
            Not: Eski sitedeki 404 veren editör linkleri ve hatalı <code>http//istanbulkirim.org</code> adresi temizlenmiştir. Güncel yayın kurulu bilgisi yönetim onayından sonra güncellenecektir.
          </div>
        </div>
        `
      );
    });
  }

  /* ---------- Copy IBAN Buttons ---------- */
  $$('[data-copy-iban]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const iban = btn.dataset.copyIban;
      const clean = iban.replace(/\s+/g, '');
      try {
        await navigator.clipboard.writeText(clean);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = clean;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = 'Kopyalandı ✓';
      btn.classList.add('copied');
      showToast('IBAN panoya kopyalandı: ' + iban);
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('copied');
      }, 2200);
    });
  });

  /* ---------- Board Members Grid + President Lead + Bio Modal ---------- */
  const boardLead = $('#boardLead');
  const boardGrid = $('#boardGrid');

  function openMemberBio(idx) {
    const m = DATA.board[idx];
    if (!m) return;
    openModal(
      `${m.name} — ${m.role}`,
      m.bio.map((p) => `<p style="margin:0 0 12px;color:var(--ink-700);line-height:1.7;">${escHtml(p)}</p>`).join('')
    );
  }

  const openPresBioBtn = $('#openPresidentBioBtn');
  if (openPresBioBtn) {
    openPresBioBtn.addEventListener('click', () => openMemberBio(0));
  }

  if (boardLead && DATA.board[0]) {
    const p = DATA.board[0];
    boardLead.innerHTML = `
      <div class="board-lead">
        <div class="board-lead-left">
          <div class="board-avatar" aria-hidden="true">${escHtml(p.initials)}</div>
          <div>
            <div class="board-role">Yönetim Kurulu Başkanı · Mart 1993'ten Bugüne</div>
            <h4 class="board-name">${escHtml(p.name)}</h4>
            <p class="board-lead-desc">Bahçesaray Dergisi İmtiyaz Sahibi · Ankara Kırım Vakfı Kurucu Üyesi · 33 yıldır İstanbul Kırım Derneği Başkanı</p>
          </div>
        </div>
        <button type="button" class="btn btn-gold btn-sm" data-bio-idx="0">Tam Özgeçmişi Oku →</button>
      </div>
    `;
    const leadBtn = $('[data-bio-idx="0"]', boardLead);
    if (leadBtn) leadBtn.addEventListener('click', () => openMemberBio(0));
  }

  if (boardGrid) {
    boardGrid.innerHTML = DATA.board.slice(1).map((m, idx) => `
      <div class="board-card">
        <div class="board-avatar" aria-hidden="true">${escHtml(m.initials)}</div>
        <div>
          <div class="board-role">${escHtml(m.role)}</div>
          <h4 class="board-name">${escHtml(m.name)}</h4>
        </div>
        ${m.bio.length
          ? `<button type="button" class="news-action" data-bio-idx="${idx + 1}" style="margin-top:auto;">Özgeçmişi Oku →</button>`
          : `<span style="font-size:0.8rem;color:var(--ink-500);margin-top:auto;">Fotoğraf ve özgeçmiş yönetimden eklenecek</span>`
        }
      </div>
    `).join('');

    $$('[data-bio-idx]', boardGrid).forEach((btn) => {
      btn.addEventListener('click', () => openMemberBio(Number(btn.dataset.bioIdx)));
    });
  }

  /* ---------- Tüzük Modal ---------- */
  const tuzukBtn = $('#openTuzukBtn');
  if (tuzukBtn) {
    tuzukBtn.addEventListener('click', () => {
      const html = DATA.tuzuk.map((p) => `<p style="margin:0 0 10px;font-size:0.92rem;color:var(--ink-700);">${escHtml(p)}</p>`).join('') +
        `<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <span style="font-size:0.84rem;color:var(--ink-500);">Kamu Yararına Dernek Kararı: 21.12.1992 · 92/3924</span>
          <a href="https://istanbulkirim.org/hakkimizda/tuzuk/" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Tam Tüzük Metni ↗</a>
        </div>`;
      openModal('Kırım Türkleri Kültür ve Yardımlaşma Derneği Tüzüğü (Özet)', html);
    });
  }

  /* ---------- Ant Etkenmen Turkish Toggle ---------- */
  const anthemToggle = $('#anthemLangToggle');
  const anthemCrh = $('#anthemCrh');
  const anthemTr = $('#anthemTr');
  if (anthemToggle && anthemCrh && anthemTr) {
    let showTr = false;
    anthemToggle.addEventListener('click', () => {
      showTr = !showTr;
      anthemCrh.style.display = showTr ? 'none' : 'grid';
      anthemTr.style.display = showTr ? 'grid' : 'none';
      anthemToggle.textContent = showTr ? 'Kırım Tatarcasını Göster' : 'Türkçe Anlamını Göster';
    });
  }

  /* ---------- Branches Directory (32 Verified Branches) ---------- */
  const branchesGrid = $('#branchesGrid');
  const branchSearch = $('#branchSearch');
  const branchCountEl = $('#branchCount');
  const branchToggleBtn = $('#branchToggleBtn');
  let branchScope = 'all';
  let branchExpanded = false;

  function renderBranches() {
    if (!branchesGrid) return;
    const q = (branchSearch?.value || '').trim().toLowerCase();
    const filtered = DATA.branches.filter((b) => {
      const matchScope = branchScope === 'all'
        || (branchScope === 'tr' && b.ulke === 'Türkiye')
        || (branchScope === 'abroad' && b.ulke !== 'Türkiye');
      const matchQ = !q || `${b.ad} ${b.sehir} ${b.ulke} ${b.adres}`.toLowerCase().includes(q);
      return matchScope && matchQ;
    });

    const limit = branchExpanded || q ? filtered.length : 9;
    const visible = filtered.slice(0, limit);

    if (branchCountEl) branchCountEl.textContent = `${filtered.length} teşkilat / şube`;

    branchesGrid.innerHTML = visible.map((b) => {
      const isIst = b.ad.includes('İstanbul Şubesi');
      return `
        <div class="branch-item ${isIst ? 'highlight' : ''}">
          <div class="branch-city">${escHtml(b.sehir || b.ulke)}${b.ulke !== 'Türkiye' ? ' · ' + escHtml(b.ulke) : ''}</div>
          <h4>${escHtml(b.ad)}</h4>
          ${b.adres ? `<p>${escHtml(b.adres)}</p>` : `<p style="color:var(--ink-500);">Resmî temsilcilik kaydı (kirimdernegi.org.tr)</p>`}
          ${b.telefon ? `<a class="branch-phone" href="tel:${escHtml(b.telefon.replace(/[^+\d]/g, ''))}">📞 ${escHtml(b.telefon)}</a>` : ''}
        </div>
      `;
    }).join('');

    if (branchToggleBtn) {
      if (q || filtered.length <= 9) {
        branchToggleBtn.style.display = 'none';
      } else {
        branchToggleBtn.style.display = 'inline-flex';
        branchToggleBtn.textContent = branchExpanded ? 'Listeyi Daralt' : `Tüm ${filtered.length} Şubeyi Göster`;
      }
    }
  }

  if (branchSearch) branchSearch.addEventListener('input', renderBranches);
  $$('#branchFilters .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('#branchFilters .pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      branchScope = btn.dataset.scope;
      branchExpanded = false;
      renderBranches();
    });
  });
  if (branchToggleBtn) {
    branchToggleBtn.addEventListener('click', () => {
      branchExpanded = !branchExpanded;
      renderBranches();
    });
  }
  renderBranches();

  /* ---------- Interactive Forms (Membership & Conditional Donation & Folk Dance) ---------- */
  const memberForm = $('#memberForm');
  const memberFeedback = $('#memberFeedback');
  if (memberForm) {
    memberForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#mName').value.trim();
      const topic = $('#mTopic').value;
      memberFeedback.innerHTML = `Teşekkürler <strong>${escHtml(name)}</strong>! "${escHtml(topic)}" başvurunuz demo ortamında başarıyla doğrulandı. Site canlıya alındığında bu kayıt doğrudan <strong>info@istanbulkirim.org</strong> adresine ve dernek paneline düşecektir.`;
      memberFeedback.classList.add('show');
      showToast('Başvuru formu doğrulandı ✓');
      memberForm.reset();
    });
  }

  // Conditional Donation Form Modal
  const openDonationBtn = $('#openDonationModal');
  if (openDonationBtn) {
    openDonationBtn.addEventListener('click', () => {
      openModal(
        'Şartlı Bağış Bildirim Formu (Bir Çocuk Okut)',
        `
        <p style="margin:0 0 16px;font-size:0.92rem;color:var(--ink-700);">
          Eski sitede tıklanmayan düz metin olarak kalan "Şartlı Bağış Formu" artık doğrudan doldurulabilir. Havale/EFT sonrası eğitim birimine hızlı bildirim bırakabilirsiniz.
        </p>
        <form id="modalDonationForm" class="form-grid">
          <div class="field"><label for="dName">Adınız Soyadınız *</label><input id="dName" required placeholder="Örn. Ayşe Yılmaz" /></div>
          <div class="field"><label for="dPhone">Cep Telefonu *</label><input id="dPhone" type="tel" required placeholder="05XX XXX XX XX" /></div>
          <div class="field"><label for="dEmail">E-posta</label><input id="dEmail" type="email" placeholder="ornek@eposta.com" /></div>
          <div class="field"><label for="dType">Bağış Türü</label>
            <select id="dType">
              <option>Aylık Düzenli Öğrenci Bursu</option>
              <option>Eğitim Havuz Hesabı (Tek Seferlik)</option>
              <option>Fitre / Zekât / Sadaka (Eğitim Şartlı)</option>
            </select>
          </div>
          <div class="field full"><label for="dNote">Açıklama / Dekont Notu</label><textarea id="dNote" rows="2" placeholder="Varsa dekont tarihi veya notunuz..."></textarea></div>
          <div class="field full">
            <label class="kvkk-check" style="margin:4px 0;"><input type="checkbox" required /> <span>6698 sayılı KVKK kapsamında şartlı bağış iletişim bilgilerimin yalnızca dernek eğitim birimince kullanılmasını onaylıyorum.</span></label>
            <button type="submit" class="btn btn-gold" style="width:100%;">Bildirimi Gönder</button>
          </div>
        </form>
        <div id="donationFeedback" class="form-feedback"></div>
        `
      );
      const f = $('#modalDonationForm');
      if (f) {
        f.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const fb = $('#donationFeedback');
          fb.innerHTML = 'Şartlı bağış bildiriminiz demo ortamında alındı ✓ Canlı sistemde <strong>egitim@istanbulkirim.org</strong> adresine anında iletilecektir.';
          fb.classList.add('show');
          f.reset();
        });
      }
    });
  }

  // Folk Dance quick interest jump
  $$('[data-select-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sel = $('#mTopic');
      if (sel) sel.value = btn.dataset.selectTopic;
      $('#iletisim')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#mName')?.focus(), 500);
    });
  });

  /* ---------- KVKK Legal Modal ---------- */
  $$('[data-open-kvkk]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(
        'KVKK Aydınlatma Metni ve Gizlilik Politikası (Taslak)',
        `
        <p style="margin:0 0 12px;font-size:0.92rem;color:var(--ink-700);">
          <strong>Veri Sorumlusu:</strong> Kırım Türkleri Kültür ve Yardımlaşma Derneği İstanbul Şubesi (Molla Gürani Mah. Akkoyunlu Sk. No:52, Çapa – Fatih / İstanbul).
        </p>
        <p style="margin:0 0 12px;font-size:0.92rem;color:var(--ink-700);">
          Dernek üyelik, gönüllülük, burs ve şartlı bağış formları aracılığıyla paylaşılan kişisel veriler; yalnızca 5253 sayılı Dernekler Kanunu ve 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) hükümleri çerçevesinde dernek faaliyetlerinin yürütülmesi ve sizinle iletişime geçilmesi amacıyla işlenir; üçüncü kişilerle ticari amaçla paylaşılmaz.
        </p>
        <p style="margin:0;font-size:0.88rem;color:var(--ink-500);">
          Eski sitede kişisel veri toplayan kayıt formunda bulunmayan KVKK aydınlatma metni ve açık rıza onayı, yeni sitede standart olarak yer alacaktır.
        </p>
        `
      );
    });
  });

  /* ---------- Board Presentation Helper (Before vs After Modal) ---------- */
  const openCompareBtn = $('#openCompareBtn');
  const hideDemoPillBtn = $('#hideDemoPillBtn');
  const demoPillWrap = $('#demoPillWrap');

  if (hideDemoPillBtn && demoPillWrap) {
    hideDemoPillBtn.addEventListener('click', () => {
      demoPillWrap.style.display = 'none';
    });
  }

  if (openCompareBtn) {
    openCompareBtn.addEventListener('click', () => {
      openModal(
        'Yönetim Kurulu Sunum Özeti — Eski Site vs. Yeni Tasarım',
        `
        <p style="margin:0 0 14px;font-size:0.92rem;color:var(--ink-700);">
          Mevcut <strong>istanbulkirim.org</strong> sitesi Mart 2021'de arşivden aktarıldığı haliyle kalmış durumda. Bu canlı önizleme, mevcut <strong>Hostinger sunucunuza ek sunucu maliyeti olmadan (0 TL)</strong> taşınabilecek şekilde tasarlanmıştır.
        </p>
        <div class="archive-table-wrap" style="margin-bottom:16px;">
          <table class="compare-table">
            <thead>
              <tr><th>Alan</th><th>Mevcut Site (2021)</th><th>Yeni Tasarım (2026)</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Ana Sayfa & Görsel</strong></td>
                <td class="tag-bad">Doğrudan Hakkımızda metni; Hansaray fotoğrafı ortadan ikiye bölünmüş; logo köşede küçük kalmış</td>
                <td class="tag-good">Tek bütün Hansaray vitrini, 1952 dernek logomuz çerçeveli ve belirgin, Başkanın Mesajı bölümü ve güven istatistikleri</td>
              </tr>
              <tr>
                <td><strong>Kırık Linkler & E-posta</strong></td>
                <td class="tag-bad">İletişim e-postası web.archive.org'a gidiyor; 4 adet 404 sayfa; boş "Son Sayı" sayfası; 24 http:// linki</td>
                <td class="tag-good">0 kırık link, tam HTTPS, doğrudan mailto/WhatsApp/telefon/harita bağlantıları</td>
              </tr>
              <tr>
                <td><strong>YouTube & Cuma Söyleşileri</strong></td>
                <td class="tag-bad">331 videoluk YouTube kanalı sitede hiç yok; altta 6 bozuk zincir ikonu 🔗</td>
                <td class="tag-good">Son konferans ve TSM konserleri siteden tek tıkla izleniyor; gerçek sosyal medya ikonları</td>
              </tr>
              <tr>
                <td><strong>Konakbay, Kadınlar & Halk Oyunları</strong></td>
                <td class="tag-bad">Üst menüde bile yok; sadece metin içi soluk linklerde gizli</td>
                <td class="tag-good">Özel "Kültür Evi" vitrininde fotoğraflı menü, afiş, buluşma saatleri ve rezervasyon</td>
              </tr>
              <tr>
                <td><strong>Çocuk Okut & Burs</strong></td>
                <td class="tag-bad">Hâlâ "110 TL = 30 USD" yazıyor; şartlı bağış butonu tıklanmıyor; burs PDF'i ham sayfa</td>
                <td class="tag-good">Tek tık IBAN kopyalama (TL/EUR/USD), doğrudan PDF indir, çalışan Şartlı Bağış formu</td>
              </tr>
              <tr>
                <td><strong>Bahçesaray & Dernekler</strong></td>
                <td class="tag-bad">Düz tablo, 8. sayı kırık link, eski 2021 dernek listesi</td>
                <td class="tag-good">Anlık aranabilir 70 sayılık arşiv + güncel 32 şube/temsilcilik rehberi + KVKK uyumu</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style="background:var(--gold-100);border:1px solid rgba(196,154,58,0.4);border-radius:10px;padding:12px 14px;font-size:0.86rem;color:var(--navy-900);">
          <strong>Canlıya Geçiş Notu:</strong> Mevcut Hostinger + LiteSpeed + PHP 8.3 altyapısı bu siteyi rahatlıkla çalıştırır. Yönetimden güncel fotoğraf, 2019 sonrası Bahçesaray PDF'leri ve güncel burs bilgisi gelince 1–2 gün içinde yayına alınabilir.
        </div>
        `
      );
    });
  }
})();
