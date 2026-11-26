/* ==========================================================================
   HAYIT CONCEPTS — Interactive Experience, Album Viewer & Contact Delivery
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* 1. RAF-Throttled Scroll Progress, Sticky Header, Hero Parallax & Back-to-Top */
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress');
  const heroBgImg = document.querySelector('.hero-bg img');

  const backToTop = document.createElement('button');
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>';
  document.body.appendChild(backToTop);

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  let scrollTicking = false;
  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      progressBar.style.width = pct + '%';
    }
    backToTop.classList.toggle('show', scrollY > 480);

    if (heroBgImg && !prefersReducedMotion && scrollY < window.innerHeight * 1.2) {
      heroBgImg.style.transform = `translate3d(0, ${scrollY * 0.14}px, 0) scale(1.06)`;
    }
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  /* 2. Mobile Navigation Drawer */
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  if (navToggle && mobileDrawer) {
    const openDrawer = () => {
      mobileDrawer.classList.add('open');
      document.body.style.overflow = 'hidden';
      navToggle.setAttribute('aria-expanded', 'true');
    };
    const closeDrawer = () => {
      mobileDrawer.classList.remove('open');
      document.body.style.overflow = '';
      navToggle.setAttribute('aria-expanded', 'false');
    };
    navToggle.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        closeDrawer();
      }
    });
  }

  /* 3. Staggered Scroll Reveal Observer */
  const staggerContainers = document.querySelectorAll(
    '.services-grid, .featured-grid, .albums-grid, .team-grid, .associates-grid, .ethos-grid, .contact-cards'
  );
  staggerContainers.forEach((container) => {
    const items = container.querySelectorAll('.reveal');
    items.forEach((item, idx) => {
      item.style.setProperty('--reveal-delay', `${Math.min(idx * 75, 320)}ms`);
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* 4. Animated Metrics Counters (index.html) */
  const metricValues = document.querySelectorAll('.metric-value[data-count]');
  if ('IntersectionObserver' in window && metricValues.length && !prefersReducedMotion) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const suffix = el.dataset.suffix || '';
          const pad = el.dataset.pad === 'true';
          const duration = 1100;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);
            el.textContent = (pad && current < 10 ? '0' : '') + current + suffix;
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
          counterObserver.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    metricValues.forEach((el) => counterObserver.observe(el));
  }

  /* 5. Interactive Card Spotlight Hover (Desktop) */
  if (finePointer && !prefersReducedMotion) {
    document.querySelectorAll('.service-card, .ethos-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* 6. Image Load Completion (Removes Shimmer Skeleton) */
  document.querySelectorAll('.album-cover img, .featured-card img, .vision-frame img, .director-photo img').forEach((img) => {
    const parent = img.parentElement;
    if (!parent) return;
    if (img.complete && img.naturalWidth > 0) {
      parent.classList.add('img-ready');
    } else {
      img.addEventListener('load', () => parent.classList.add('img-ready'), { once: true });
      img.addEventListener('error', () => parent.classList.add('img-ready'), { once: true });
    }
  });

  /* 7. Dynamic Copyright Year */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* 8. Project Album Category Filters & Full-Screen Album Viewer (work.html) */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const albumCards = document.querySelectorAll('.album-card');

  if (filterBtns.length && albumCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        albumCards.forEach((card) => {
          const match = category === 'all' || card.dataset.category === category;
          card.classList.remove('filter-enter');
          card.classList.toggle('hidden', !match);
          if (match) {
            void card.offsetWidth;
            card.classList.add('filter-enter');
          }
        });
      });
    });
  }

  const albumModal = document.getElementById('albumModal');
  const albumTitleEl = document.getElementById('albumModalTitle');
  const albumDescEl = document.getElementById('albumModalDesc');
  const albumCounterEl = document.getElementById('albumCounter');
  const albumStageImg = document.getElementById('albumStageImg');
  const albumFilmstrip = document.getElementById('albumFilmstrip');
  const albumCloseBtn = document.getElementById('albumCloseBtn');
  const albumPrevBtn = document.getElementById('albumPrevBtn');
  const albumNextBtn = document.getElementById('albumNextBtn');

  if (albumModal && albumStageImg && albumCards.length) {
    let activeImages = [];
    let currentIndex = 0;

    function renderSlide(index, animate) {
      if (!activeImages.length) return;
      currentIndex = (index + activeImages.length) % activeImages.length;
      const src = activeImages[currentIndex];

      const apply = () => {
        albumStageImg.src = src;
        albumStageImg.alt = `${albumTitleEl.textContent} — Photo ${currentIndex + 1}`;
        albumCounterEl.textContent = `${currentIndex + 1} / ${activeImages.length}`;
        albumStageImg.classList.remove('switching');

        const thumbs = albumFilmstrip.querySelectorAll('.album-thumb');
        thumbs.forEach((t, i) => {
          t.classList.toggle('active', i === currentIndex);
          if (i === currentIndex) {
            t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }
        });
      };

      if (animate && !prefersReducedMotion) {
        albumStageImg.classList.add('switching');
        setTimeout(apply, 130);
      } else {
        apply();
      }
    }

    function openAlbum(card) {
      const title = card.dataset.title || 'Project Album';
      const desc = card.dataset.desc || '';
      const images = JSON.parse(card.dataset.images || '[]');
      if (!images.length) return;

      activeImages = images;
      albumTitleEl.textContent = title;
      albumDescEl.textContent = desc;

      // Build filmstrip thumbnails on demand
      albumFilmstrip.innerHTML = '';
      images.forEach((src, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'album-thumb';
        btn.setAttribute('aria-label', `View photo ${i + 1}`);
        btn.innerHTML = `<img src="${src}" alt="${title} thumbnail ${i + 1}" loading="lazy" decoding="async">`;
        btn.addEventListener('click', () => renderSlide(i, true));
        albumFilmstrip.appendChild(btn);
      });

      renderSlide(0, false);
      albumModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeAlbum() {
      albumModal.classList.remove('open');
      document.body.style.overflow = '';
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname);
      }
    }

    albumCards.forEach((card) => {
      card.addEventListener('click', () => openAlbum(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openAlbum(card);
        }
      });
    });

    if (albumCloseBtn) albumCloseBtn.addEventListener('click', closeAlbum);
    if (albumPrevBtn) albumPrevBtn.addEventListener('click', () => renderSlide(currentIndex - 1, true));
    if (albumNextBtn) albumNextBtn.addEventListener('click', () => renderSlide(currentIndex + 1, true));

    document.addEventListener('keydown', (e) => {
      if (!albumModal.classList.contains('open')) return;
      if (e.key === 'Escape') closeAlbum();
      if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1, true);
      if (e.key === 'ArrowRight') renderSlide(currentIndex + 1, true);
    });

    // Touch swipe support inside Album Viewer
    let touchStartX = 0;
    albumStageImg.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    albumStageImg.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 45) {
        renderSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1, true);
      }
    }, { passive: true });

    // Auto-open album if navigated via hash (e.g. work.html#penta-duo)
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      const targetCard = document.getElementById(targetId);
      if (targetCard && targetCard.classList.contains('album-card')) {
        setTimeout(() => openAlbum(targetCard), 220);
      }
    }
  }

  /* 9. Contact Form Submission -> hayitconcepts@gmail.com */
  const contactForm = document.getElementById('hayitContactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm && formStatus && submitBtn) {
    const RECIPIENT_EMAIL = 'hayitconcepts@gmail.com';

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = contactForm.querySelector('#cf-name').value.trim();
      const email = contactForm.querySelector('#cf-email').value.trim();
      const phone = contactForm.querySelector('#cf-phone').value.trim();
      const projectType = contactForm.querySelector('#cf-type').value;
      const subject = contactForm.querySelector('#cf-subject').value.trim();
      const message = contactForm.querySelector('#cf-message').value.trim();

      if (!name || !email || !message) {
        formStatus.className = 'form-status show error';
        formStatus.textContent = 'Please complete your name, email address, and project inquiry message.';
        return;
      }

      const originalBtnHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Transmitting Inquiry...';
      formStatus.className = 'form-status';

      const payload = {
        name,
        email,
        phone: phone || 'Not provided',
        project_type: projectType,
        subject: subject || `New ${projectType} Inquiry from ${name}`,
        message,
        _subject: `[Hayit Concepts] ${subject || projectType + ' Inquiry'} — ${name}`,
        _replyto: email,
        _template: 'table',
        _captcha: 'false'
      };

      const mailtoSubject = encodeURIComponent(`[Hayit Concepts] ${subject || projectType + ' Inquiry'} — ${name}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'Not provided'}\nProject Type: ${projectType}\n\nMessage:\n${message}`
      );
      const mailtoHref = `mailto:${RECIPIENT_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && (data.success === 'true' || data.success === true || res.status === 200)) {
          formStatus.className = 'form-status show success';
          formStatus.innerHTML = `<strong>Inquiry Sent Successfully.</strong> Thank you, ${escapeHtml(name)}. Your message has been forwarded directly to <strong>${RECIPIENT_EMAIL}</strong>. Our architectural team will respond shortly.`;
          contactForm.reset();
        } else {
          throw new Error(data.message || 'Email relay returned an error.');
        }
      } catch (err) {
        formStatus.className = 'form-status show error';
        formStatus.innerHTML = `Could not reach the online mail relay right now. You can send your pre-filled inquiry immediately via your email client: <a href="${mailtoHref}">Send directly to ${RECIPIENT_EMAIL}</a>.`;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[m]);
  }
})();
