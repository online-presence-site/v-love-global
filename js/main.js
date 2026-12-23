/**
 * V-Love Global — Single-Page B2B Export House Interactions
 * Clean ES6+ Vanilla JS (Zero build tools, zero external dependencies)
 */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '919004389881';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const handleHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  handleHeaderScroll();
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Slide-Over Drawer
     ------------------------------------------------------------------------ */
  const drawer = document.getElementById('mobile-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const openMenuBtn = document.getElementById('mobile-menu-open');
  const closeMenuBtn = document.getElementById('mobile-menu-close');

  const setDrawerOpen = (isOpen) => {
    if (!drawer || !drawerBackdrop || !openMenuBtn) return;
    drawer.classList.toggle('is-open', isOpen);
    drawerBackdrop.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    drawerBackdrop.setAttribute('aria-hidden', String(!isOpen));
    openMenuBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('drawer-open', isOpen);

    if (isOpen && closeMenuBtn) {
      closeMenuBtn.focus({ preventScroll: true });
    } else if (!isOpen) {
      openMenuBtn.focus({ preventScroll: true });
    }
  };

  if (openMenuBtn) {
    openMenuBtn.addEventListener('click', () => setDrawerOpen(true));
  }
  if (closeMenuBtn) {
    closeMenuBtn.addEventListener('click', () => setDrawerOpen(false));
  }
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', () => setDrawerOpen(false));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });
  document.querySelectorAll('.mobile-nav-link, .mobile-drawer-cta').forEach((link) => {
    link.addEventListener('click', () => {
      if (drawer && drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        drawerBackdrop.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        drawerBackdrop.setAttribute('aria-hidden', 'true');
        openMenuBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('drawer-open');
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Engine (IntersectionObserver, unobserves after reveal)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Active Section Spy for Sticky Navbar & Mobile Drawer
     ------------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('.nav-link[data-section], .mobile-nav-link[data-section]');
  const spySectionIds = ['home', 'products', 'markets', 'about', 'process', 'faq', 'quote'];
  const spySections = spySectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const matches = link.dataset.section === sectionId;
      link.classList.toggle('is-active', matches);
      if (matches && link.classList.contains('nav-link')) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if ('IntersectionObserver' in window && spySections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0 }
    );
    spySections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     5. Division Filter Pills & Hero Quick-Links
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('[data-division-filter]');
  const productCards = document.querySelectorAll('.product-card[data-division]');

  const applyDivisionFilter = (filterValue) => {
    filterButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.divisionFilter === filterValue);
    });
    productCards.forEach((card) => {
      const show = filterValue === 'all' || card.dataset.division === filterValue;
      card.classList.toggle('is-filtered-out', !show);
      if (show) card.classList.add('is-revealed');
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyDivisionFilter(btn.dataset.divisionFilter));
  });

  document.querySelectorAll('[data-filter-link]').forEach((chip) => {
    chip.addEventListener('click', () => {
      applyDivisionFilter(chip.dataset.filterLink);
    });
  });

  /* ------------------------------------------------------------------------
     6. Interactive 4-Tab Product Explorer & Overview Card Linking
     ------------------------------------------------------------------------ */
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn[data-tab]'));
  const tabPanels = document.querySelectorAll('.tab-panel');
  const productDetailsSection = document.getElementById('product-details');

  const activateTab = (tabKey, shouldFocusTab = false) => {
    tabButtons.forEach((btn) => {
      const active = btn.dataset.tab === tabKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
      if (active && shouldFocusTab) {
        btn.focus({ preventScroll: true });
      }
    });

    tabPanels.forEach((panel) => {
      const active = panel.id === `panel-${tabKey}`;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });

    // Ensure active tab button scrolls neatly into view on mobile pill bar
    const activeBtn = tabButtons.find((b) => b.dataset.tab === tabKey);
    if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
      const tabsBar = activeBtn.closest('.tabs-bar');
      if (tabsBar && tabsBar.scrollWidth > tabsBar.clientWidth) {
        const left = activeBtn.offsetLeft - tabsBar.clientWidth / 2 + activeBtn.clientWidth / 2;
        tabsBar.scrollTo({ left, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }
  };

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
      if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
      if (e.key === 'Home') nextIdx = 0;
      if (e.key === 'End') nextIdx = tabButtons.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        activateTab(tabButtons[nextIdx].dataset.tab, true);
      }
    });
  });

  // Clicking a 2x2 Product Overview Card scrolls to #product-details and activates tab
  productCards.forEach((card) => {
    const handleCardSelect = () => {
      const targetTab = card.dataset.targetTab;
      if (!targetTab) return;
      activateTab(targetTab);
      if (productDetailsSection) {
        productDetailsSection.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    };

    card.addEventListener('click', handleCardSelect);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCardSelect();
      }
    });
  });

  // Prefill RFQ dropdown when clicking "Request Formal RFQ" inside a product tab
  const rfqProductSelect = document.getElementById('rfq-product');
  document.querySelectorAll('.prefill-rfq[data-product]').forEach((link) => {
    link.addEventListener('click', () => {
      if (rfqProductSelect) {
        rfqProductSelect.value = link.dataset.product;
        clearFieldError(rfqProductSelect);
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Interactive Global Trade Corridors Map
     ------------------------------------------------------------------------ */
  const corridorData = {
    gcc: {
      tag: 'Primary Maritime Lane',
      transit: 'Sea Transit: 4–8 Days',
      title: 'Middle East & GCC Markets',
      desc: 'Rapid feeder and direct vessel connections from West India ports into Dubai, Jeddah, Dammam, Sohar, and Doha — ideal for recurring Basmati rice, whole spices, and seasonal ethnic fashion replenishment.',
      ports: 'Jebel Ali (UAE), Jeddah, Dammam, Hamad',
      lines: '1121 Basmati Rice, Spices, Festive Jewellery',
    },
    europe: {
      tag: 'Direct Mainline Corridor',
      transit: 'Sea Transit: 18–26 Days',
      title: 'Europe & United Kingdom',
      desc: 'Compliance-ready exports meeting EU/UK residue, grading, and labeling protocols with SGS/Intertek pre-shipment inspection support across agro and organic cotton apparel lines.',
      ports: 'Rotterdam, Hamburg, Felixstowe, London Gateway',
      lines: 'Basmati Rice, Ground Spices, Cotton Garments',
    },
    americas: {
      tag: 'Transoceanic Trade Route',
      transit: 'Sea Transit: 24–34 Days',
      title: 'North America',
      desc: 'Reliable container shipments and air-freight assortments serving specialty grocery distributors, ethnic retail chains, and private-label apparel brands across the USA and Canada.',
      ports: 'New York / Newark, Houston, Los Angeles, Toronto',
      lines: 'Aged Basmati, Spice Blends, Fashion Jewellery',
    },
    africa: {
      tag: 'High-Growth Maritime Lane',
      transit: 'Sea Transit: 12–22 Days',
      title: 'East, West & Southern Africa',
      desc: 'Strong bulk non-Basmati and parboiled rice supply lines paired with flexible container stuffing options tailored for wholesale trade importers across major African ports.',
      ports: 'Mombasa, Dar es Salaam, Durban, Lagos (Apapa)',
      lines: 'IR64 / Sona Masoori Rice, Spices, Everyday Apparel',
    },
    apac: {
      tag: 'Regional Trade Corridor',
      transit: 'Sea Transit: 8–18 Days',
      title: 'Asia-Pacific & Oceania',
      desc: 'Frequent sailings connecting Indian agricultural belts and garment clusters with retail importers and food-service buyers across Singapore, Malaysia, Australia, and New Zealand.',
      ports: 'Singapore, Port Klang, Sydney, Melbourne',
      lines: 'Whole & Ground Spices, Rice, Contemporary Apparel',
    },
  };

  const corridorButtons = document.querySelectorAll('.corridor-btn[data-corridor]');
  const routeLines = document.querySelectorAll('.route-line[data-route]');
  const mapNodes = document.querySelectorAll('.map-node[data-route]');

  const corridorRegionTag = document.getElementById('corridor-region-tag');
  const corridorTransit = document.getElementById('corridor-transit');
  const corridorTitle = document.getElementById('corridor-title');
  const corridorDesc = document.getElementById('corridor-desc');
  const corridorPorts = document.getElementById('corridor-ports');
  const corridorLines = document.getElementById('corridor-lines');

  const selectCorridor = (key) => {
    const info = corridorData[key];
    if (!info) return;

    corridorButtons.forEach((btn) => {
      const active = btn.dataset.corridor === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    routeLines.forEach((line) => {
      line.classList.toggle('is-active', line.dataset.route === key);
    });
    mapNodes.forEach((node) => {
      node.classList.toggle('is-active', node.dataset.route === key);
    });

    if (corridorRegionTag) corridorRegionTag.textContent = info.tag;
    if (corridorTransit) corridorTransit.textContent = info.transit;
    if (corridorTitle) corridorTitle.textContent = info.title;
    if (corridorDesc) corridorDesc.textContent = info.desc;
    if (corridorPorts) corridorPorts.textContent = info.ports;
    if (corridorLines) corridorLines.textContent = info.lines;
  };

  corridorButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectCorridor(btn.dataset.corridor));
  });
  mapNodes.forEach((node) => {
    node.addEventListener('click', () => selectCorridor(node.dataset.route));
  });

  /* ------------------------------------------------------------------------
     8. FAQ Accordions (Smooth CSS Grid Height Transition)
     ------------------------------------------------------------------------ */
  const accordionItems = document.querySelectorAll('#faq-accordion .accordion-item');
  accordionItems.forEach((item) => {
    const trigger = item.querySelector('.accordion-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');

      // Keep UI clean by closing sibling panels
      accordionItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          const otherBtn = other.querySelector('.accordion-trigger');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });

  /* ------------------------------------------------------------------------
     9. Copy Email Button Utility
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const text = copyEmailBtn.dataset.copy || 'viraj.gohil@oesexportimport.com';
      try {
        await navigator.clipboard.writeText(text);
        copyEmailBtn.textContent = 'Copied!';
      } catch {
        // Fallback for restricted clipboard contexts
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        copyEmailBtn.textContent = 'Copied!';
      }
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy';
      }, 2200);
    });
  }

  /* ------------------------------------------------------------------------
     10. B2B RFQ Form Validation & WhatsApp Redirection
     ------------------------------------------------------------------------ */
  const rfqForm = document.getElementById('rfq-form');
  const confirmationBox = document.getElementById('rfq-confirmation');
  const fallbackLink = document.getElementById('rfq-wa-fallback');

  const clearFieldError = (input) => {
    const group = input.closest('.form-group');
    if (group) group.classList.remove('has-error');
    const errEl = document.getElementById(`err-${input.name}`);
    if (errEl) errEl.textContent = '';
  };

  const setFieldError = (input, message) => {
    const group = input.closest('.form-group');
    if (group) group.classList.add('has-error');
    const errEl = document.getElementById(`err-${input.name}`);
    if (errEl) errEl.textContent = message;
  };

  if (rfqForm) {
    const requiredInputs = rfqForm.querySelectorAll('[required]');
    requiredInputs.forEach((input) => {
      input.addEventListener('input', () => clearFieldError(input));
      input.addEventListener('change', () => clearFieldError(input));
    });

    rfqForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let firstInvalid = null;
      const formData = new FormData(rfqForm);

      const rules = [
        { name: 'name', msg: 'Please enter your full name.' },
        { name: 'company', msg: 'Please enter your company name.' },
        { name: 'country', msg: 'Please specify destination country or port.' },
        { name: 'email', msg: 'Please enter a valid business email.', isEmail: true },
        { name: 'phone', msg: 'Please enter your WhatsApp or phone number.' },
        { name: 'product', msg: 'Please select a product category.' },
        { name: 'moq', msg: 'Please enter your estimated quantity / MOQ.' },
      ];

      rules.forEach((rule) => {
        const input = rfqForm.elements[rule.name];
        const value = (formData.get(rule.name) || '').toString().trim();
        let valid = value.length > 0;

        if (valid && rule.isEmail) {
          valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }

        if (!valid) {
          setFieldError(input, rule.msg);
          if (!firstInvalid) firstInvalid = input;
        } else {
          clearFieldError(input);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: false });
        return;
      }

      const name = formData.get('name').toString().trim();
      const company = formData.get('company').toString().trim();
      const country = formData.get('country').toString().trim();
      const email = formData.get('email').toString().trim();
      const phone = formData.get('phone').toString().trim();
      const product = formData.get('product').toString().trim();
      const moq = formData.get('moq').toString().trim();
      const packaging = (formData.get('packaging') || 'Not Specified').toString().trim();
      const incoterms = (formData.get('incoterms') || 'Not Sure').toString().trim();
      const timeline = (formData.get('timeline') || '').toString().trim();
      const notes = (formData.get('notes') || '').toString().trim();

      const messageLines = [
        'Hello V-Love Global, I would like to submit an Export RFQ:',
        '',
        `*Name:* ${name}`,
        `*Company:* ${company}`,
        `*Destination Country / Port:* ${country}`,
        `*Email:* ${email}`,
        `*WhatsApp / Phone:* ${phone}`,
        `*Product Category:* ${product}`,
        `*Estimated Quantity (MOQ):* ${moq}`,
        `*Packaging Preference:* ${packaging}`,
        `*Preferred Incoterms:* ${incoterms}`,
      ];

      if (timeline) {
        messageLines.push(`*Target Dispatch Window:* ${timeline}`);
      }
      if (notes) {
        messageLines.push(`*Notes / Specs:* ${notes}`);
      }

      const encodedMessage = encodeURIComponent(messageLines.join('\n'));
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

      if (fallbackLink) {
        fallbackLink.href = whatsappUrl;
      }
      if (confirmationBox) {
        confirmationBox.hidden = false;
        confirmationBox.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }
})();
