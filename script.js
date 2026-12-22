const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===================================================================
// TRAVEL MAP - Built with D3.js (SVG). No tile/marker alignment issues.
// ===================================================================

// All cities with EXACT [longitude, latitude] for D3 (note: D3 uses [lng, lat])
const cities = [
  { id: 'tel-aviv', name: 'Tel Aviv', lonLat: [34.78, 32.08], group: 'israel' },
  { id: 'sydney', name: 'Sydney', lonLat: [151.21, -33.87], group: 'australia-nz' },
  { id: 'auckland', name: 'Auckland', lonLat: [174.76, -36.85], group: 'australia-nz' },
  { id: 'kathmandu', name: 'Kathmandu', lonLat: [85.32, 27.72], group: 'nepal' },
  { id: 'london', name: 'London', lonLat: [-0.13, 51.51], group: 'london' },
  { id: 'azores', name: 'Azores', lonLat: [-25.50, 37.75], group: 'azores-lisbon' },
  { id: 'lisbon', name: 'Lisbon', lonLat: [-9.14, 38.72], group: 'azores-lisbon' },
  { id: 'new-york', name: 'New York', lonLat: [-74.01, 40.71], group: 'usa' },
  { id: 'phoenix', name: 'Phoenix', lonLat: [-112.07, 33.45], group: 'usa' },
  { id: 'sri-lanka', name: 'Sri Lanka', lonLat: [79.86, 6.93], group: 'sri-lanka-maldives' },
  { id: 'maldives', name: 'Maldives', lonLat: [73.51, 4.18], group: 'sri-lanka-maldives' },
  { id: 'zakopane', name: 'S. Poland', lonLat: [19.95, 49.30], group: 'poland-slovakia' },
  { id: 'tatras', name: 'Slovakia', lonLat: [20.30, 49.06], group: 'poland-slovakia' },
  { id: 'n-spain', name: 'N. Spain', lonLat: [-1.98, 43.32], group: 'spain-france' },
  { id: 'paris', name: 'Paris', lonLat: [2.35, 48.86], group: 'spain-france' },
  { id: 'provence', name: 'Provence', lonLat: [5.45, 43.53], group: 'spain-france' },
  { id: 'athens', name: 'Athens', lonLat: [23.73, 37.98], group: 'greece' },
  { id: 'thessaloniki', name: 'N. Greece', lonLat: [22.94, 40.64], group: 'greece' },
  { id: 'peloponnese', name: 'Peloponnese', lonLat: [22.11, 37.04], group: 'greece' },
  { id: 'rhodes', name: 'Rhodes', lonLat: [28.22, 36.43], group: 'greece' },
  { id: 'berlin', name: 'Germany', lonLat: [13.41, 52.52], group: 'germany-warsaw' },
  { id: 'warsaw', name: 'Warsaw', lonLat: [21.01, 52.23], group: 'germany-warsaw' },
  { id: 'bucharest', name: 'Romania', lonLat: [26.10, 44.43], group: 'romania-slovenia-tuscany' },
  { id: 'ljubljana', name: 'Slovenia', lonLat: [14.51, 46.06], group: 'romania-slovenia-tuscany' },
  { id: 'florence', name: 'Tuscany', lonLat: [11.26, 43.77], group: 'romania-slovenia-tuscany' }
];

const insightGroups = [
  { id: 'israel', name: 'Israel', title: 'Core Operations', insight: 'Building resilient products in the world\'s most dynamic tech ecosystem.', home: true },
  { id: 'australia-nz', name: 'Australia & New Zealand', title: 'Long-Term Planning', insight: 'Success in remote markets requires meticulous logistics and vision.' },
  { id: 'nepal', name: 'Nepal', title: 'High-Altitude Leadership', insight: 'Staying calm and making decisions under extreme physical and mental pressure.' },
  { id: 'london', name: 'London', title: 'Global Connectivity', insight: 'Navigating diverse cultures and international business standards.' },
  { id: 'azores-lisbon', name: 'Azores & Lisbon', title: 'Adaptability', insight: 'Navigating shifting environments with agility and curiosity.' },
  { id: 'usa', name: 'New York & Phoenix', title: 'Market Scale', insight: 'Understanding the velocity and requirements of the US market.' },
  { id: 'sri-lanka-maldives', name: 'Sri Lanka & Maldives', title: 'The Power of Focus', insight: 'Finding clarity and strategic depth in complex environments.' },
  { id: 'poland-slovakia', name: 'South Poland & Slovakia', title: 'Endurance', insight: 'Pushing boundaries in tough terrains - the same mindset needed for long product cycles.' },
  { id: 'spain-france', name: 'N. Spain, Paris & Provence', title: 'Aesthetic Precision', insight: 'Perfection in the details, from gastronomy to UI/UX.' },
  { id: 'greece', name: 'Greece, Rhodes & Peloponnese', title: 'Heritage & Scale', insight: 'Building on solid foundations while scaling for the future.' },
  { id: 'germany-warsaw', name: 'Germany & Warsaw', title: 'Systemic Efficiency', insight: 'Mastering optimization, structure, and operational excellence.' },
  { id: 'romania-slovenia-tuscany', name: 'Romania, Slovenia & Tuscany', title: 'Resourcefulness', insight: 'Discovering growth opportunities in emerging and classic landscapes.' }
];

// Flight paths from Israel
const ISRAEL = [34.78, 32.08];
const flightTargets = [
  [-74.01, 40.71],   // New York
  [151.21, -33.87],  // Sydney
  [85.32, 27.72],    // Kathmandu
  [-0.13, 51.51],    // London
  [73.51, 4.18]      // Maldives
];

// ===================================================================
// D3 MAP INITIALIZATION
// ===================================================================
let projection, path, svg, g, zoom, mapContainer, tooltip;
let activeGroupId = null;
let cachedWorldData = null;
let resizeTimer = null;

function initD3Map() {
  mapContainer = document.getElementById('map-container');
  tooltip = document.getElementById('map-tooltip');
  if (!mapContainer) return;

  const width = mapContainer.clientWidth;
  const height = mapContainer.clientHeight;

  // Natural Earth projection - looks great, no distortion
  projection = d3.geoNaturalEarth1()
    .scale(width / 5.5)
    .translate([width / 2, height / 2]);

  path = d3.geoPath().projection(projection);

  svg = d3.select('#world-map')
    .attr('width', width)
    .attr('height', height);

  g = svg.append('g');

  // Zoom & pan
  // On touch devices, only respond to pinch (≥2 touches) so a single-finger
  // vertical swipe scrolls the page instead of panning the map.
  zoom = d3.zoom()
    .scaleExtent([1, 8])
    .filter((event) => {
      if (event.type === 'wheel') return event.ctrlKey || event.metaKey;
      if (event.type === 'touchstart') return event.touches && event.touches.length >= 2;
      // mousedown, dblclick, etc. on desktop
      return !event.ctrlKey && !event.button;
    })
    .on('zoom', (event) => {
      g.attr('transform', event.transform);
    });

  svg.call(zoom);

  // Load world data
  d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json').then((world) => {
    cachedWorldData = world;
    const skeleton = mapContainer.querySelector('.map-skeleton');
    if (skeleton) skeleton.remove();
    renderMap(world);
    buildSidebar();
  }).catch(() => {
    const container = document.getElementById('map-container');
    if (container) container.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#6b7280;font-size:0.9rem;">Map could not be loaded. Please try again later.</div>';
  });
}

function renderMap(world) {
  const land = topojson.feature(world, world.objects.land);
  g.append('g')
    .selectAll('path')
    .data(land.features || [land])
    .join('path')
    .attr('class', 'land')
    .attr('d', path);
  drawFlightPaths();
  drawMarkers();
}

function drawFlightPaths() {
  flightTargets.forEach((target) => {
    const arcGen = d3.geoInterpolate(ISRAEL, target);
    const arcPoints = d3.range(0, 1.01, 0.02).map((t) => arcGen(t));

    const line = d3.line()
      .x((d) => projection(d)[0])
      .y((d) => projection(d)[1])
      .curve(d3.curveBasis);

    g.append('path')
      .datum(arcPoints)
      .attr('class', 'flight-path')
      .attr('d', line);
  });
}

function drawMarkers() {
  cities.forEach((city) => {
    const [x, y] = projection(city.lonLat);
    const group = insightGroups.find((ig) => ig.id === city.group);
    const isHome = group && group.home;

    const markerG = g.append('g')
      .attr('class', `marker-group ${isHome ? 'home-marker' : ''}`)
      .attr('transform', `translate(${x}, ${y})`)
      .style('cursor', 'pointer');

    // Outer glow (subtle)
    markerG.append('circle')
      .attr('class', 'marker-glow')
      .attr('r', isHome ? 8 : 5);

    // Pulse ring (home only)
    markerG.append('circle')
      .attr('class', 'marker-pulse')
      .attr('r', 4);

    // Core dot
    markerG.append('circle')
      .attr('class', 'marker-dot')
      .attr('r', isHome ? 3.5 : 2.5);

    // Hover interactions
    markerG.on('mouseenter', (event) => {
      if (group) showTooltip(event, city.name, group);
      d3.select(event.currentTarget).select('.marker-dot').transition().duration(200).attr('r', 4);
      d3.select(event.currentTarget).select('.marker-glow').transition().duration(200).attr('r', 10).style('opacity', 0.3);
    });

    markerG.on('mouseleave', (event) => {
      hideTooltip();
      const r = isHome ? 3.5 : 2.5;
      const gr = isHome ? 8 : 5;
      d3.select(event.currentTarget).select('.marker-dot').transition().duration(200).attr('r', r);
      d3.select(event.currentTarget).select('.marker-glow').transition().duration(200).attr('r', gr).style('opacity', isHome ? 0.2 : 0.12);
    });

    markerG.on('click', () => {
      if (group) selectGroup(group.id);
    });
  });
}

function showTooltip(event, cityName, group) {
  const rect = mapContainer.getBoundingClientRect();
  const x = event.clientX - rect.left + 15;
  const y = event.clientY - rect.top - 10;

  tooltip.textContent = '';
  const _loc = document.createElement('div');
  _loc.className = 'tooltip-location';
  _loc.textContent = cityName;
  const _title = document.createElement('div');
  _title.className = 'tooltip-insight-title';
  _title.textContent = group.title;
  const _text = document.createElement('div');
  _text.className = 'tooltip-insight-text';
  _text.textContent = group.insight;
  tooltip.append(_loc, _title, _text);
  tooltip.style.display = 'block';
  tooltip.style.left = x + 'px';
  tooltip.style.top = y + 'px';

  // Keep tooltip within bounds
  const tr = tooltip.getBoundingClientRect();
  if (x + tr.width > mapContainer.clientWidth) {
    tooltip.style.left = (x - tr.width - 30) + 'px';
  }
  if (y + tr.height > mapContainer.clientHeight) {
    tooltip.style.top = Math.max(0, y - tr.height) + 'px';
  }
}

function hideTooltip() {
  tooltip.style.display = 'none';
}

function selectGroup(id) {
  if (!projection) return;
  activeGroupId = id;
  const groupCities = cities.filter((c) => c.group === id);
  if (groupCities.length === 0) return;

  // Calculate bounding box of all cities in group
  const coords = groupCities.map((c) => projection(c.lonLat));
  const xs = coords.map((c) => c[0]);
  const ys = coords.map((c) => c[1]);

  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);

  const width = mapContainer.clientWidth;
  const height = mapContainer.clientHeight;

  const dx = (x1 - x0) || 100;
  const dy = (y1 - y0) || 100;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;

  const scale = Math.min(6, 0.8 / Math.max(dx / width, dy / height));
  const translate = [width / 2 - scale * cx, height / 2 - scale * cy];

  svg.transition()
    .duration(1200)
    .call(zoom.transform, d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale));

  // Update sidebar
  document.querySelectorAll('.location-item').forEach((item) => {
    item.classList.toggle('active', item.dataset.id === id);
  });
}

function resetMapView() {
  if (!svg || !zoom) return;
  svg.transition()
    .duration(1000)
    .call(zoom.transform, d3.zoomIdentity);
  activeGroupId = null;
  document.querySelectorAll('.location-item').forEach((item) => item.classList.remove('active'));
}

// Wire reset button (inside map-container)
const resetBtn = document.querySelector('#map-container button');
if (resetBtn) resetBtn.addEventListener('click', resetMapView);

function buildSidebar() {
  const list = document.getElementById('locationList');
  if (!list) return;

  insightGroups.forEach((group) => {
    const groupCities = cities.filter((c) => c.group === group.id);
    const cityNames = groupCities.map((c) => c.name).join(', ');

    const item = document.createElement('div');
    item.className = 'location-item';
    item.dataset.id = group.id;
    item.setAttribute('aria-label', group.name + ': ' + group.title);
    const _dot = document.createElement('span');
    _dot.className = 'location-dot';
    const _inner = document.createElement('div');
    const _name = document.createElement('div');
    _name.className = 'location-name';
    _name.textContent = group.name;
    const _label = document.createElement('div');
    _label.className = 'location-insight-label';
    _label.textContent = group.title;
    const _cities = document.createElement('div');
    _cities.className = 'location-cities';
    _cities.textContent = cityNames;
    _inner.append(_name, _label, _cities);
    item.append(_dot, _inner);
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.addEventListener('click', () => selectGroup(group.id));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectGroup(group.id);
      }
    });
    list.appendChild(item);
  });
}

// ===================================================================
// SCROLL ANIMATIONS & NAV
// ===================================================================
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.1 }
);

// Animate bento cards on scroll - stagger-1 through stagger-7 defined in style.css
document.querySelectorAll('.bento-card').forEach((el, i) => {
  el.classList.add('fade-in');
  const staggerIndex = (i % 7) + 1; // cycles 1-7 across all cards
  el.classList.add(`stagger-${staggerIndex}`);
  observer.observe(el);
});

// Also observe elements with fade-in already set in HTML (e.g. terminal, pillar cards)
document.querySelectorAll('.fade-in:not(.bento-card)').forEach((el) => {
  observer.observe(el);
});

// Active nav state: the section under the nav wins; at the page bottom, the last one.
// Sections without their own link light up the nearest link above them.
const sections = Array.from(document.querySelectorAll('section[id]'));
const navCta = document.getElementById('nav-cta');
const linkTargets = new Set(
  Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'))
    .map((a) => a.getAttribute('href'))
    .filter((h) => h && h.startsWith('#'))
    .map((h) => h.slice(1))
);
let currentNavId = null;
function setActiveNav(id) {
  if (id === currentNavId) return;
  currentNavId = id;
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
    const isActive = link.getAttribute('href') === '#' + id;
    if (link.classList.contains('nav-link')) link.classList.toggle('nav-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  if (navCta) {
    if (id === 'contact') navCta.setAttribute('aria-current', 'location');
    else navCta.removeAttribute('aria-current');
  }
}
function updateActiveNav() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  let activeId = null;
  if (atBottom && sections.length) {
    activeId = sections[sections.length - 1].id;
  } else {
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 120) {
        if (linkTargets.has(section.id)) activeId = section.id;
      } else break;
    }
  }
  setActiveNav(activeId || 'home');
}
let navTicking = false;
window.addEventListener('scroll', () => {
  if (!navTicking) {
    navTicking = true;
    requestAnimationFrame(() => { navTicking = false; updateActiveNav(); });
  }
}, { passive: true });
window.addEventListener('load', updateActiveNav);
updateActiveNav();

// Mobile menu
const mobileToggle = document.getElementById('mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');

function setMobileMenu(open) {
  if (!mobileToggle || !mobileMenu) return;
  mobileMenu.classList.toggle('hidden', !open);
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (mobileToggle && mobileMenu) {
  mobileToggle.addEventListener('click', () => {
    setMobileMenu(mobileMenu.classList.contains('hidden'));
  });
}

// Smooth scroll + close mobile menu
// Content above a target can grow during the scroll (lazy map, images),
// so check once the scroll ends and correct if the target drifted.
let settleTimer = null;
function scrollToSettled(target) {
  // Reveal what is about to come into view, so the visitor never lands on a blank section
  const section = target.closest('section') || target;
  section.querySelectorAll('.fade-in, .section-reveal').forEach((el) => el.classList.add('visible'));

  const behavior = prefersReducedMotion ? 'auto' : 'smooth';
  target.scrollIntoView({ behavior, block: 'start' });

  // Content above can still grow (map, list, images). Re-check every 400ms
  // for up to 3s, and stop as soon as the visitor scrolls on their own.
  clearInterval(settleTimer);
  const startedAt = Date.now();
  const stop = () => {
    clearInterval(settleTimer);
    ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, stop));
  };
  ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true }));
  settleTimer = setInterval(() => {
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    if (Math.abs(target.getBoundingClientRect().top - margin) > 40) {
      target.scrollIntoView({ behavior, block: 'start' });
    }
    if (Date.now() - startedAt > 3000) stop();
  }, 400);
}

if (location.hash.length > 1) {
  window.addEventListener('load', () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) setTimeout(() => scrollToSettled(target), 300);
  });
}
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (href === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) scrollToSettled(target);
    }
    // Close mobile menu
    if (mobileMenu && !mobileMenu.classList.contains('hidden')) setMobileMenu(false);
  });
});

// Init map when travel section is visible
// d3 and topojson load only when the visitor nears the map, not on page load
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = resolve;
    el.onerror = reject;
    document.head.appendChild(el);
  });
}

const mapObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        mapObserver.disconnect();
        loadScript('https://d3js.org/d3.v7.min.js')
          .then(() => loadScript('https://d3js.org/topojson.v3.min.js'))
          .then(initD3Map)
          .catch(() => {
            const sk = document.querySelector('#map-container .map-skeleton span');
            if (sk) sk.textContent = 'Map unavailable';
          });
      }
    });
  },
  { rootMargin: '600px 0px' }
);

const travelSection = document.getElementById('travel');
if (travelSection) mapObserver.observe(travelSection);

// Handle resize (debounced, uses cached data)
window.addEventListener('resize', () => {
  if (!svg || !cachedWorldData) return;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const width = mapContainer.clientWidth;
    const height = mapContainer.clientHeight;
    projection.scale(width / 5.5).translate([width / 2, height / 2]);
    svg.attr('width', width).attr('height', height);
    g.selectAll('*').remove();
    renderMap(cachedWorldData);
  }, 250);
});

// ── Inquiry form (tailored resume request / message) ──
// Rows land in the Supabase `inquiries` table (anon INSERT only, no reads).
function initInquiryForm() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;

  const SUPABASE_URL = 'https://cbkuupjmemimbfuahizn.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNia3V1cGptZW1pbWJmdWFoaXpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5NTkyNjEsImV4cCI6MjA4NzUzNTI2MX0.q4BDFj5KN25_FmI2yofH9SBDsFcep9GKZ_VL3UMJLb0';

  const emailInput = document.getElementById('inq-email');
  const companyInput = document.getElementById('inq-company');
  const jdInput = document.getElementById('inq-jd');
  const messageInput = document.getElementById('inq-message');
  const honeypot = document.getElementById('inq-website');
  const btn = document.getElementById('inquiry-btn');
  const btnLabel = document.getElementById('inquiry-btn-label');
  const status = document.getElementById('inquiry-status');
  const intentBtns = form.querySelectorAll('.inquiry-intent');
  const jdWrap = document.getElementById('inq-jd-wrap');
  const companyLabel = form.querySelector('label[for="inq-company"]');
  const messageLabel = document.getElementById('inq-message-label');

  function setError(input, show) {
    const err = document.getElementById(input.id + '-err');
    if (err) err.hidden = !show;
    if (show) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  function clearErrors() {
    [emailInput, companyInput, messageInput].forEach((i) => setError(i, false));
  }
  [emailInput, companyInput, messageInput].forEach((i) =>
    i.addEventListener('input', () => setError(i, false))
  );

  let intent = 'resume_request';

  intentBtns.forEach(b => b.addEventListener('click', () => {
    intent = b.dataset.intent;
    intentBtns.forEach(x => {
      const active = x === b;
      x.classList.toggle('inquiry-intent-active', active);
      x.setAttribute('aria-pressed', String(active));
    });
    const isResume = intent === 'resume_request';
    jdWrap.hidden = !isResume;
    companyLabel.textContent = isResume ? 'Company and role' : 'Company and role (optional)';
    messageLabel.textContent = isResume ? 'Anything I should know? (optional)' : 'Your message';
    clearErrors();
    btnLabel.textContent = isResume ? 'Request tailored resume' : 'Send message';
    hideStatus();
  }));

  function hideStatus() {
    status.hidden = true;
  }

  function showStatus(text, ok, mailHref) {
    status.textContent = '';
    status.hidden = false;
    status.classList.remove('text-emerald-400', 'text-amber-400');
    status.classList.add(ok ? 'text-emerald-400' : 'text-amber-400');
    if (ok) {
      status.textContent = text;
    } else {
      status.append(text + ' ');
      const a = document.createElement('a');
      a.href = mailHref || 'mailto:hadarsap@gmail.com';
      a.className = 'underline';
      a.textContent = 'email me directly';
      status.append(a, '.');
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideStatus();

    clearErrors();
    const email = emailInput.value.trim();
    const isResume = intent === 'resume_request';
    const company = companyInput.value.trim();
    const message = messageInput.value.trim();
    const bad = [];
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push(emailInput);
    if (isResume && !company) bad.push(companyInput);
    if (!isResume && !message) bad.push(messageInput);
    if (bad.length) {
      bad.forEach((i) => setError(i, true));
      bad[0].focus();
      return;
    }

    // Honeypot filled = bot. Pretend success, store nothing.
    if (honeypot.value) {
      form.reset();
      showStatus(isResume ? 'Got it. A tailored resume is on its way within 24 hours.' : 'Message sent. I reply within 24 hours.', true);
      return;
    }

    btn.disabled = true;
    try {
      const r = await fetch(SUPABASE_URL + '/rest/v1/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          type: intent,
          email: email,
          company_role: company || null,
          jd_link: (isResume && jdInput.value.trim()) || null,
          message: message || null,
          page_url: location.pathname + location.search
        })
      });
      if (!r.ok) throw new Error('insert failed');
      try { window.dispatchEvent(new CustomEvent('inquiry-sent', { detail: { intent: intent } })); } catch (_) {}
      form.reset();
      showStatus(isResume ? 'Got it. A tailored resume is on its way within 24 hours.' : 'Message sent. I reply within 24 hours.', true);
    } catch (_) {
      // Keep what the visitor typed: prefill the email so the inquiry isn't lost
      const lines = [
        isResume ? 'Tailored resume request' : 'Message',
        company ? 'Company and role: ' + company : '',
        (isResume && jdInput.value.trim()) ? 'Job description: ' + jdInput.value.trim() : '',
        message,
        'Reply to: ' + email
      ].filter(Boolean);
      const subject = isResume ? 'Tailored resume request' + (company ? ' - ' + company : '') : 'Message from hadarsap.online';
      const href = 'mailto:hadarsap@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      showStatus('Something went wrong. Your details are saved in this email, please', false, href);
    } finally {
      btn.disabled = false;
    }
  });
}

initInquiryForm();

// ── Scroll progress bar ───────────────────────────────
(function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  let ticking = false;
  function update() {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = Math.min(pct, 100) + '%';
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

// ── Copy email ────────────────────────────────────────
function copyEmail(btn) {
  const COPIED_ICON = 'Copied! <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>';
  const showCopied = () => {
    const orig = btn.innerHTML;
    btn.innerHTML = COPIED_ICON;
    setTimeout(() => { btn.innerHTML = orig; }, 2000);
  };
  navigator.clipboard.writeText('hadarsap@gmail.com').then(showCopied).catch(() => {
    try {
      const ta = document.createElement('textarea');
      ta.value = 'hadarsap@gmail.com';
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showCopied();
    } catch (e) {}
  });
}

const copyEmailBtn = document.getElementById('copy-email-btn');
if (copyEmailBtn) copyEmailBtn.addEventListener('click', () => copyEmail(copyEmailBtn));

// ===================================================================
// TERMINAL ANIMATION
// ===================================================================
function initTerminal() {
  const cmdEl = document.getElementById('terminal-cmd');
  const caretEl = document.getElementById('terminal-caret');
  const outputEl = document.getElementById('terminal-output');
  if (!cmdEl || !caretEl || !outputEl) return;

  const COMMAND = './launch-product.sh';
  const OUTPUT_LINES = [
    { text: 'Initializing leadership profile...', cls: 'dim' },
    { text: 'Loading career context...', cls: 'dim' },
    { text: '[OK] Product strategy aligned with business KPIs', cls: 'ok' },
    { text: '[OK] Cross-functional teams led across 4 continents', cls: 'ok' },
    { text: '[OK] 0-to-1 AI products shipped, 3 times', cls: 'ok' },
    { text: '[OK] Enterprise scale + startup speed unlocked', cls: 'ok' },
    { text: '[OK] BI pipelines cut reporting time by 90%', cls: 'ok' },
    { text: 'Ready to build from within.', cls: 'accent' },
  ];
  let hasRun = false;

  function runTerminal() {
    if (hasRun) return;
    hasRun = true;
    if (prefersReducedMotion) {
      cmdEl.textContent = COMMAND;
      OUTPUT_LINES.forEach((line) => {
        const div = document.createElement('div');
        div.className = 'terminal-output-line terminal-line-' + line.cls;
        div.textContent = line.text;
        outputEl.appendChild(div);
      });
      return;
    }
    caretEl.classList.add('no-blink');
    let i = 0;
    const typeInterval = setInterval(() => {
      cmdEl.textContent += COMMAND[i];
      i++;
      if (i >= COMMAND.length) {
        clearInterval(typeInterval);
        OUTPUT_LINES.forEach((line, idx) => {
          setTimeout(() => {
            const div = document.createElement('div');
            div.className = 'terminal-output-line terminal-line-' + line.cls;
            div.textContent = line.text;
            div.style.opacity = '0';
            outputEl.appendChild(div);
            requestAnimationFrame(() => {
              div.style.transition = 'opacity 0.2s ease';
              div.style.opacity = '1';
            });
            if (idx === OUTPUT_LINES.length - 1) {
              caretEl.classList.remove('no-blink');
            }
          }, 350 + idx * 260);
        });
      }
    }, 42);
  }

  setTimeout(runTerminal, prefersReducedMotion ? 0 : 500);
  const terminalCard = document.getElementById('hero-terminal');
  if (terminalCard) terminalCard.addEventListener('click', runTerminal);
}
initTerminal();

// ===================================================================
// COUNT-UP ANIMATION
// ===================================================================

function animateCountUp(el, target, suffix, duration) {
  if (prefersReducedMotion) { el.textContent = target + suffix; return; }
  const start = performance.now();
  function update(now) {
    const progress = Math.max(0, Math.min((now - start) / duration, 1));
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const countUpObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.countup, 10);
    const suffix = el.dataset.suffix || '';
    animateCountUp(el, target, suffix, 1400);
    countUpObserver.unobserve(el);
  });
}, { threshold: 0.3 });

document.querySelectorAll('[data-countup]').forEach((el) => countUpObserver.observe(el));

// ===================================================================
// GIT LOG TIMELINE
// ===================================================================
function initGitLog() {
  const commits = document.querySelectorAll('.gitlog-commit');
  if (!commits.length) return;

  // Click and keyboard to expand/collapse detail
  commits.forEach((commit) => {
    const toggle = () => {
      const idx = commit.dataset.gitlog;
      const detail = document.getElementById('gitlog-detail-' + idx);
      if (detail) {
        const isOpen = detail.classList.toggle('open');
        commit.setAttribute('aria-expanded', String(isOpen));
      }
    };
    commit.addEventListener('click', (e) => { if (!e.target.closest('a')) toggle(); });
    commit.addEventListener('keydown', (e) => {
      if (e.target.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  // Stagger commits in, then auto-expand each detail
  const glObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (prefersReducedMotion) {
        commits.forEach((commit, i) => {
          commit.classList.add('gl-visible');
          const detail = document.getElementById('gitlog-detail-' + i);
          if (detail) detail.classList.add('open');
          commit.setAttribute('aria-expanded', 'true');
        });
        glObserver.disconnect();
        return;
      }
      commits.forEach((commit, i) => {
        setTimeout(() => {
          commit.classList.add('gl-visible');
          setTimeout(() => {
            const detail = document.getElementById('gitlog-detail-' + i);
            if (detail) detail.classList.add('open');
            commit.setAttribute('aria-expanded', 'true');
          }, 320);
        }, i * 280);
      });
      glObserver.disconnect();
    });
  }, { threshold: 0.2 });

  const card = document.querySelector('.gitlog-card');
  if (card) glObserver.observe(card);
}
initGitLog();

// ===================================================================
// API RESPONSE CARD
// ===================================================================
function initApiCard() {
  const lines = document.querySelectorAll('#api-card .api-line');
  if (!lines.length) return;

  const apiObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      lines.forEach((line, i) => {
        if (prefersReducedMotion) line.classList.add('al-visible');
        else setTimeout(() => line.classList.add('al-visible'), 80 + i * 90);
      });
      apiObserver.disconnect();
    });
  }, { threshold: 0.3 });

  const card = document.getElementById('api-card');
  if (card) apiObserver.observe(card);
}
initApiCard();

// ===================================================================
// THEME TOGGLE (dark / light)
// ===================================================================
(function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const apply = (theme) => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    // Label describes the action, matching the visible icon (moon=go dark, sun=go light)
    const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', nextLabel);
    btn.setAttribute('title', nextLabel);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0a0e1a' : '#f8f9fa');
  };

  apply(document.documentElement.classList.contains('dark') ? 'dark' : 'light');

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  btn.addEventListener('click', () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    apply(next);
    try {
      const system = systemDark.matches ? 'dark' : 'light';
      if (next === system) localStorage.removeItem('theme');
      else localStorage.setItem('theme', next);
    } catch (e) {}
  });
  // With no stored choice, follow the system when it switches (e.g. at sunset)
  systemDark.addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (_) {}
    if (!saved && !new URLSearchParams(location.search).get('theme')) apply(e.matches ? 'dark' : 'light');
  });
})();

// ===================================================================
// CHIP TILT (physical hover - desktop only)
// ===================================================================
function initPillarTabs() {
  const tabs = document.querySelectorAll('.pillar-tab');
  const panels = document.querySelectorAll('.pillar-panel');
  if (!tabs.length) return;

  const activeClasses = [
    ['bg-blue-500', 'text-white', 'border-blue-500'],
    ['bg-[#0d9488]', 'text-white', 'border-[#0d9488]'],
    ['bg-green-600', 'text-white', 'border-green-600'],
  ];
  const inactiveClasses = ['bg-white', 'text-[#6b7280]', 'border-[#e5e7eb]'];

  function activate(index) {
    tabs.forEach((tab, i) => {
      tab.classList.remove(...activeClasses[i]);
      tab.classList.remove(...inactiveClasses);
      tab.setAttribute('aria-selected', 'false');
      if (i === index) {
        tab.classList.add(...activeClasses[i]);
        tab.setAttribute('aria-selected', 'true');
      } else {
        tab.classList.add(...inactiveClasses);
      }
    });
    panels.forEach((panel, i) => {
      panel.classList.toggle('hidden', i !== index);
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(i));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') activate((i + 1) % tabs.length);
      if (e.key === 'ArrowLeft') activate((i - 1 + tabs.length) % tabs.length);
      if (e.key === 'Home') { e.preventDefault(); activate(0); }
      if (e.key === 'End') { e.preventDefault(); activate(tabs.length - 1); }
    });
  });

  activate(0);
}

initPillarTabs();

const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!prefersReducedMotion && supportsHover) {
  document.querySelectorAll('.chip-interactive').forEach((chip) => {
    chip.addEventListener('mousemove', (e) => {
      const rect = chip.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      chip.style.transform = 'perspective(300px) rotateX(' + (dy * -7) + 'deg) rotateY(' + (dx * 7) + 'deg) scale(1.06)';
    });
    chip.addEventListener('mouseleave', () => { chip.style.transform = ''; });
  });
}




// ===================================================================
// SECTION HEADER REVEAL ANIMATIONS
// Section headings + description paragraphs animate in on scroll.
// ===================================================================
(function initSectionReveals() {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '-40px 0px 0px 0px' });

  document.querySelectorAll('.section-reveal').forEach((el) => revealObserver.observe(el));
})();
