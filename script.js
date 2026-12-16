/* ==========================================================================
   Annapurna Home Developers — Dynamic Data Renderer, BTS Carousel & Lightbox
   Reads all content, statuses, timelines, and media paths from data.json.
   ========================================================================== */

(function () {
  'use strict';

  const PIN_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  const CHECK_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const ARROW_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  const CHEVRON_LEFT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
  const CHEVRON_RIGHT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const ZOOM_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6M8 11h6"/></svg>';
  const CLOSE_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  /**
   * Full-Image Lightbox Modal (displays exact natural aspect ratio, uncropped)
   */
  const Lightbox = (function () {
    let modal = null;
    let imgEl = null;
    let captionEl = null;
    let counterEl = null;
    let prevBtn = null;
    let nextBtn = null;
    let items = [];
    let currentIndex = 0;

    function ensureDom() {
      if (modal) return;
      modal = document.createElement('div');
      modal.className = 'lightbox';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Full-size photo viewer');
      modal.innerHTML = `
        <button type="button" class="lightbox__close" aria-label="Close full image">${CLOSE_SVG}</button>
        <button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Previous photo">${CHEVRON_LEFT}</button>
        <div class="lightbox__dialog">
          <div class="lightbox__stage">
            <img class="lightbox__img" src="" alt="">
          </div>
          <div class="lightbox__bar">
            <span class="lightbox__counter"></span>
            <span class="lightbox__caption"></span>
          </div>
        </div>
        <button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Next photo">${CHEVRON_RIGHT}</button>
      `;
      document.body.appendChild(modal);

      imgEl = modal.querySelector('.lightbox__img');
      captionEl = modal.querySelector('.lightbox__caption');
      counterEl = modal.querySelector('.lightbox__counter');
      prevBtn = modal.querySelector('.lightbox__nav--prev');
      nextBtn = modal.querySelector('.lightbox__nav--next');
      const closeBtn = modal.querySelector('.lightbox__close');

      closeBtn.addEventListener('click', close);
      prevBtn.addEventListener('click', () => step(-1));
      nextBtn.addEventListener('click', () => step(1));

      modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
      });

      document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('is-open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      });
    }

    function render() {
      if (!items.length) return;
      const entry = items[currentIndex];
      imgEl.src = encodeURI(entry.src);
      imgEl.alt = entry.title || 'Full photo';
      captionEl.textContent = entry.caption ? `${entry.title} — ${entry.caption}` : (entry.title || '');
      counterEl.textContent = items.length > 1 ? `${currentIndex + 1} / ${items.length}` : 'FULL VIEW';
      const hideNav = items.length <= 1;
      prevBtn.hidden = hideNav;
      nextBtn.hidden = hideNav;
    }

    function step(delta) {
      if (items.length <= 1) return;
      currentIndex = (currentIndex + delta + items.length) % items.length;
      render();
    }

    function open(list, index) {
      ensureDom();
      items = Array.isArray(list) ? list : [list];
      currentIndex = Math.max(0, Math.min(items.length - 1, index || 0));
      render();
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      if (!modal) return;
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    return { open, close };
  })();

  function buildWhatsAppUrl(phoneDigits, text) {
    const cleanDigits = String(phoneDigits || '').replace(/\D/g, '');
    return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(text)}`;
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (!btn || !drawer) return;

    btn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function applyCommonCompanyData(data) {
    const { company, builder } = data;
    document.querySelectorAll('[data-company]').forEach((el) => {
      const key = el.getAttribute('data-company');
      if (company[key]) el.textContent = company[key];
    });
    document.querySelectorAll('[data-builder]').forEach((el) => {
      const key = el.getAttribute('data-builder');
      if (builder[key]) el.textContent = builder[key];
    });

    ['nav-logo', 'hero-logo', 'footer-logo'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && company.logo) el.src = company.logo;
    });

    const heroElev = document.getElementById('hero-elevation-img');
    if (heroElev && company.heroImage) heroElev.src = company.heroImage;

    ['hero-builder-img', 'about-builder-img'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && builder.photo) el.src = builder.photo;
    });

    const telHref = `tel:${company.phone.replace(/\s+/g, '')}`;
    const waHref = buildWhatsAppUrl(
      company.whatsapp,
      `Hello, I would like to inquire about 2 BHK apartments from ${company.name} in ${company.location}.`
    );

    document.querySelectorAll('[data-dial-builder]').forEach((el) => {
      el.setAttribute('href', telHref);
    });

    const callBtn = document.getElementById('contact-call-btn');
    const cardPhone = document.getElementById('card-phone');
    const waBtn = document.getElementById('contact-wa-btn');
    const cardEmail = document.getElementById('card-email');

    if (callBtn) callBtn.href = telHref;
    if (cardPhone) cardPhone.href = telHref;
    if (waBtn) waBtn.href = waHref;
    if (cardEmail) cardEmail.href = `mailto:${company.email}`;

    const yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /**
   * Renders the interactive Construction BTS Horizontal Carousel
   * (Uniform aspect ratio, touch-swipe, Prev/Next, Dots, Click-to-Lightbox)
   */
  function renderConstructionBtsCarousel(btsList) {
    const shell = document.getElementById('bts-carousel');
    if (!shell || !Array.isArray(btsList) || !btsList.length) return;

    const lightboxItems = btsList.map((item) => ({
      src: item.image,
      title: item.title,
      caption: item.caption
    }));

    shell.innerHTML = `
      <div class="bts-toolbar">
        <div class="bts-toolbar__meta">
          <span class="bts-toolbar__count" id="bts-counter">1 / ${btsList.length}</span>
          <span>Swipe or click any photo to view full size</span>
        </div>
        <div class="bts-nav-group">
          <button type="button" class="bts-arrow-btn" id="bts-prev" aria-label="Previous construction photo">${CHEVRON_LEFT}</button>
          <button type="button" class="bts-arrow-btn" id="bts-next" aria-label="Next construction photo">${CHEVRON_RIGHT}</button>
        </div>
      </div>

      <div class="bts-viewport" id="bts-viewport">
        <div class="bts-track" id="bts-track">
          ${btsList
            .map(
              (item, idx) => `
              <article class="bts-slide">
                <button type="button" class="bts-slide__trigger" data-bts-idx="${idx}" aria-label="Open full photo: ${item.title}">
                  <div class="bts-slide__media">
                    <img src="${encodeURI(item.image)}" alt="${item.title} — ${item.caption}" class="bts-slide__img" loading="lazy">
                    <span class="bts-slide__phase">${item.phase || ''}</span>
                    <span class="bts-slide__zoom">${ZOOM_SVG}<span>Full Photo</span></span>
                  </div>
                  <div class="bts-slide__body">
                    <h3 class="bts-slide__title">${item.title}</h3>
                    <p class="bts-slide__caption">${item.caption}</p>
                  </div>
                </button>
              </article>`
            )
            .join('')}
        </div>
      </div>

      <div class="bts-dots" id="bts-dots" role="tablist" aria-label="Construction BTS slides"></div>
    `;

    const viewport = document.getElementById('bts-viewport');
    const track = document.getElementById('bts-track');
    const prevBtn = document.getElementById('bts-prev');
    const nextBtn = document.getElementById('bts-next');
    const dotsEl = document.getElementById('bts-dots');
    const counterEl = document.getElementById('bts-counter');

    let index = 0;

    function getVisibleCount() {
      return window.innerWidth <= 720 ? 1 : 2;
    }

    function getMaxIndex() {
      return Math.max(0, btsList.length - getVisibleCount());
    }

    function buildDots() {
      const maxIdx = getMaxIndex();
      dotsEl.innerHTML = Array.from({ length: maxIdx + 1 }, (_, i) => `
        <button type="button" class="bts-dot ${i === index ? 'is-active' : ''}" data-dot-idx="${i}" aria-label="Go to slide ${i + 1}"></button>
      `).join('');

      dotsEl.querySelectorAll('.bts-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          index = Number(dot.getAttribute('data-dot-idx'));
          update();
        });
      });
    }

    function update() {
      const visible = getVisibleCount();
      const maxIdx = getMaxIndex();
      index = Math.max(0, Math.min(maxIdx, index));

      const firstSlide = track.querySelector('.bts-slide');
      const gap = 20;
      const stepPx = firstSlide ? firstSlide.getBoundingClientRect().width + gap : 0;
      track.style.transform = `translateX(-${index * stepPx}px)`;

      prevBtn.disabled = index === 0;
      nextBtn.disabled = index >= maxIdx;

      const endShown = Math.min(btsList.length, index + visible);
      counterEl.textContent = visible > 1
        ? `${index + 1}–${endShown} / ${btsList.length}`
        : `${index + 1} / ${btsList.length}`;

      dotsEl.querySelectorAll('.bts-dot').forEach((d, i) => {
        d.classList.toggle('is-active', i === index);
      });
    }

    prevBtn.addEventListener('click', () => {
      index = Math.max(0, index - 1);
      update();
    });

    nextBtn.addEventListener('click', () => {
      index = Math.min(getMaxIndex(), index + 1);
      update();
    });

    // Touch-swipe support for mobile
    let touchStartX = 0;
    let touchStartY = 0;
    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) {
          index = Math.min(getMaxIndex(), index + 1);
        } else {
          index = Math.max(0, index - 1);
        }
        update();
      }
    }, { passive: true });

    // Click to open Full-Image Lightbox
    track.querySelectorAll('.bts-slide__trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-bts-idx'));
        Lightbox.open(lightboxItems, idx);
      });
    });

    window.addEventListener('resize', () => {
      buildDots();
      update();
    });

    buildDots();
    update();
  }

  function renderHomePage(data) {
    // 1. Hero Stats
    const statsEl = document.getElementById('hero-stats');
    if (statsEl && Array.isArray(data.company.heroStats)) {
      statsEl.innerHTML = data.company.heroStats
        .map(
          (stat) => `
          <div class="hero-stat">
            <div class="hero-stat__value">${stat.value}</div>
            <div class="hero-stat__label">${stat.label}</div>
          </div>`
        )
        .join('');
    }

    // 2. Journey of Trust Timeline
    const trackEl = document.getElementById('timeline-track');
    const spotlightEl = document.getElementById('timeline-spotlight');
    if (trackEl && spotlightEl && Array.isArray(data.timeline)) {
      let activeIndex = data.timeline.length - 1;

      const nodesHtml = data.timeline
        .map(
          (item, idx) => `
          <button type="button" class="timeline-node ${idx === activeIndex ? 'is-active' : ''}" data-timeline-idx="${idx}">
            <div class="timeline-node__top">
              <span class="timeline-node__dot"></span>
              <span class="timeline-node__period">${item.period}</span>
            </div>
            <h3 class="timeline-node__title">${item.title}</h3>
            <p class="timeline-node__loc">${item.location}</p>
            <span class="timeline-node__scale">${item.scale}</span>
          </button>`
        )
        .join('');

      trackEl.insertAdjacentHTML('beforeend', nodesHtml);

      const renderSpotlight = (idx) => {
        activeIndex = idx;
        const item = data.timeline[idx];
        const linkedProject = data.projects.find((p) => p.id === item.projectId);
        const isDemand = linkedProject && linkedProject.statusTone === 'high-demand';

        trackEl.querySelectorAll('.timeline-node').forEach((n, i) => {
          n.classList.toggle('is-active', i === idx);
        });

        const fillEl = document.getElementById('timeline-fill');
        if (fillEl) {
          const pct = ((idx + 1) / data.timeline.length) * 100;
          fillEl.style.width = `${pct}%`;
        }

        const heights = [48, 72, 98];
        spotlightEl.innerHTML = `
          <div>
            <span class="timeline-spotlight__badge ${isDemand ? 'timeline-spotlight__badge--demand' : 'timeline-spotlight__badge--sold'}">
              ${isDemand ? '<span class="pulse-dot"></span>' : ''}
              ${item.period} • ${item.status}
            </span>
            <h3 class="timeline-spotlight__title">${item.title}</h3>
            <p class="timeline-spotlight__text">${item.milestone}</p>
            ${
              linkedProject
                ? `<a href="${linkedProject.page}" class="btn btn--secondary" style="padding: 10px 18px; font-size: 0.86rem;">
                     <span>View ${item.title}</span>
                     ${ARROW_SVG}
                   </a>`
                : ''
            }
          </div>
          <div class="timeline-spotlight__graphic" aria-label="Growth Tracker Chart">
            <div style="font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700; color: var(--slate-500); margin-bottom: 6px;">TRUST &amp; DELIVERY MILESTONES</div>
            <div class="growth-bars">
              ${data.timeline
                .map(
                  (t, i) => `
                  <div class="growth-bar ${i === idx ? 'is-active' : ''}">
                    <div class="growth-bar__col" style="height: ${heights[i] || 80}%;"></div>
                    <span class="growth-bar__year">${t.year}</span>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        `;
      };

      trackEl.querySelectorAll('.timeline-node').forEach((node) => {
        node.addEventListener('click', () => {
          renderSpotlight(Number(node.getAttribute('data-timeline-idx')));
        });
      });

      renderSpotlight(activeIndex);
    }

    // 3. About the Builder
    const summaryEl = document.getElementById('builder-summary');
    const eduEl = document.getElementById('builder-education');
    const expEl = document.getElementById('builder-experience');
    if (summaryEl) summaryEl.textContent = data.builder.summary;
    if (eduEl && Array.isArray(data.builder.education)) {
      eduEl.innerHTML = data.builder.education
        .map(
          (e) => `
          <li class="cred-item">
            <span class="cred-item__primary">${e.degree}</span>
            <span class="cred-item__secondary">${e.institution}</span>
          </li>`
        )
        .join('');
    }
    if (expEl && Array.isArray(data.builder.experience)) {
      expEl.innerHTML = data.builder.experience
        .map(
          (x) => `
          <li class="cred-item">
            <span class="cred-item__primary">${x.company}</span>
            <span class="cred-item__secondary">${x.role}</span>
          </li>`
        )
        .join('');
    }

    // 4. Explore Our Projects (Exact Order from data.json)
    const gridEl = document.getElementById('projects-grid');
    if (gridEl && Array.isArray(data.projects)) {
      gridEl.innerHTML = data.projects
        .map((p, idx) => {
          const isDemand = p.statusTone === 'high-demand';
          return `
            <a href="${p.page}" class="project-card ${idx === 0 ? 'project-card--featured' : ''}">
              <div class="project-card__media">
                <img src="${encodeURI(p.image)}" alt="${p.name} in ${p.location}" class="project-card__img">
                <span class="project-card__badge ${isDemand ? 'project-card__badge--demand' : 'project-card__badge--sold'}">
                  ${isDemand ? '<span class="pulse-dot" aria-hidden="true"></span>' : ''}
                  ${p.status}
                </span>
                <span class="project-card__year">${p.years}</span>
              </div>
              <div class="project-card__body">
                <h3 class="project-card__title">${p.name}</h3>
                <span class="project-card__loc">${PIN_SVG} ${p.location}</span>
                <div class="project-card__specs">
                  <span class="spec-chip">${p.type}</span>
                  <span class="spec-chip">${p.configuration}</span>
                </div>
                <ul class="project-card__highlights">
                  ${p.highlights.slice(0, 3).map((h) => `<li>${h}</li>`).join('')}
                </ul>
                <div class="project-card__footer">
                  <span>Open Project Details</span>
                  ${ARROW_SVG}
                </div>
              </div>
            </a>`;
        })
        .join('');
    }

    // 5. Construction BTS Carousel
    renderConstructionBtsCarousel(data.constructionBts);
  }

  function renderProjectDetailPage(data, projectId) {
    const project = data.projects.find((p) => p.id === projectId);
    if (!project) return;

    document.title = `${project.name} | ${data.company.name}`;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt('proj-breadcrumb-name', project.name);
    setTxt('proj-name', project.name);
    setTxt('proj-location', project.location);
    setTxt('proj-desc', project.description);
    setTxt('proj-spec-type', project.type);
    setTxt('proj-spec-config', project.configuration);
    setTxt('proj-spec-years', project.years);
    setTxt('proj-spec-location', project.location);

    const statusBadge = document.getElementById('proj-status-badge');
    if (statusBadge) {
      const isDemand = project.statusTone === 'high-demand';
      statusBadge.className = `timeline-spotlight__badge ${isDemand ? 'timeline-spotlight__badge--demand' : 'timeline-spotlight__badge--sold'}`;
      statusBadge.innerHTML = `${isDemand ? '<span class="pulse-dot"></span>' : ''}${project.status}`;
    }

    const mediaEl = document.getElementById('proj-hero-media');
    if (mediaEl) {
      mediaEl.innerHTML = `
        <img src="${encodeURI(project.image)}" alt="${project.name} in ${project.location}" class="project-hero__img">
        <span class="bts-slide__zoom">${ZOOM_SVG}<span>View Full Photo</span></span>
      `;
      mediaEl.setAttribute('role', 'button');
      mediaEl.setAttribute('tabindex', '0');
      mediaEl.setAttribute('aria-label', `View full photo of ${project.name}`);

      const openProjectPhoto = () => {
        Lightbox.open(
          [
            {
              src: project.image,
              title: project.name,
              caption: `${project.location} (${project.years})`
            }
          ],
          0
        );
      };

      mediaEl.addEventListener('click', openProjectPhoto);
      mediaEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProjectPhoto();
        }
      });
    }

    const waUrl = buildWhatsAppUrl(data.company.whatsapp, project.whatsappMessage);
    const waBtn = document.getElementById('proj-wa-btn');
    if (waBtn) waBtn.href = waUrl;

    const amenitiesEl = document.getElementById('proj-amenities');
    if (amenitiesEl && Array.isArray(project.amenities)) {
      amenitiesEl.innerHTML = project.amenities
        .map(
          (a) => `
          <div class="amenity-card">
            <div class="amenity-card__icon">${CHECK_SVG}</div>
            <h3 class="amenity-card__title">${a.title}</h3>
            <p class="amenity-card__detail">${a.detail}</p>
          </div>`
        )
        .join('');
    }

    const highlightsEl = document.getElementById('proj-highlights');
    if (highlightsEl && Array.isArray(project.highlights)) {
      highlightsEl.innerHTML = project.highlights
        .map((h) => `<li>${CHECK_SVG}<span>${h}</span></li>`)
        .join('');
    }

    renderConstructionBtsCarousel(data.constructionBts);

    const othersEl = document.getElementById('other-projects');
    if (othersEl) {
      const others = data.projects.filter((p) => p.id !== projectId);
      othersEl.innerHTML = others
        .map((p) => {
          const isDemand = p.statusTone === 'high-demand';
          return `
            <a href="${p.page}" class="project-card">
              <div class="project-card__media">
                <img src="${encodeURI(p.image)}" alt="${p.name} in ${p.location}" class="project-card__img">
                <span class="project-card__badge ${isDemand ? 'project-card__badge--demand' : 'project-card__badge--sold'}">
                  ${isDemand ? '<span class="pulse-dot"></span>' : ''}
                  ${p.status}
                </span>
                <span class="project-card__year">${p.years}</span>
              </div>
              <div class="project-card__body">
                <h3 class="project-card__title">${p.name}</h3>
                <span class="project-card__loc">${PIN_SVG} ${p.location}</span>
                <div class="project-card__specs">
                  <span class="spec-chip">${p.type}</span>
                  <span class="spec-chip">${p.configuration}</span>
                </div>
                <div class="project-card__footer">
                  <span>Inspect ${p.name}</span>
                  ${ARROW_SVG}
                </div>
              </div>
            </a>`;
        })
        .join('');
    }
  }

  async function init() {
    initMobileMenu();
    try {
      const response = await fetch('data.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      applyCommonCompanyData(data);

      const pageType = document.body.getAttribute('data-page');
      if (pageType === 'home') {
        renderHomePage(data);
      } else if (pageType === 'project') {
        const projectId = document.body.getAttribute('data-project-id');
        renderProjectDetailPage(data, projectId);
      }
    } catch (err) {
      console.error('Failed to load data.json:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
