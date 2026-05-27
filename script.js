/* ── script.js ── */

/* ─── Custom Cursor ──────────────────────────────────────────── */
const cursor      = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursor-trail');
let mouseX = 0, mouseY = 0, trailX = 0, trailY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

// Smooth trail
function animateTrail() {
  trailX += (mouseX - trailX) * 0.12;
  trailY += (mouseY - trailY) * 0.12;
  cursorTrail.style.left = trailX + 'px';
  cursorTrail.style.top  = trailY + 'px';
  requestAnimationFrame(animateTrail);
}
animateTrail();

// Hover states
document.querySelectorAll('a, button, .bubble, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
});

/* ─── Navigation scroll ──────────────────────────────────────── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 30);
});

/* ─── Mobile hamburger ───────────────────────────────────────── */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
let menuOpen = false;

hamburger.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu.classList.toggle('open', menuOpen);

  const [s1, s2] = hamburger.querySelectorAll('span');
  if (menuOpen) {
    s1.style.transform = 'translateY(6.5px) rotate(45deg)';
    s2.style.transform = 'translateY(-6.5px) rotate(-45deg)';
  } else {
    s1.style.transform = '';
    s2.style.transform = '';
  }
});

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    menuOpen = false;
    mobileMenu.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => s.style.transform = '');
  });
});

/* ─── Intersection Observer — reveal & skill bars ────────────── */
const revealEls = document.querySelectorAll('[data-reveal]');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger sibling elements
      const delay = entry.target.closest('.skills-grid, .projects-grid, .tech-bubbles, .about-stats')
        ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 80
        : 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* ─── Skill bars animate on scroll ──────────────────────────── */
const skillObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-item').forEach((item, i) => {
        const level = item.dataset.level || '70';
        const fill  = item.querySelector('.skill-fill');
        setTimeout(() => {
          fill.style.width = level + '%';
        }, i * 120);
      });
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.skill-group').forEach(g => skillObserver.observe(g));

/* ─── Counter animation ──────────────────────────────────────── */
function animateCount(el, target, duration = 1500) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    // Ease out
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-count]').forEach(el => {
        animateCount(el, parseInt(el.dataset.count));
      });
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const aboutStats = document.querySelector('.about-stats');
if (aboutStats) counterObserver.observe(aboutStats);

/* ─── Smooth active nav link ────────────────────────────────── */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === '#' + entry.target.id) {
          link.style.color = 'var(--accent)';
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

/* ─── Hero role text typewriter ─────────────────────────────── */
const roles = [
  'Available for work',
  'Full Stack Developer',
  'UI/UX Enthusiast',
  'Open Source Fan',
];
let roleIdx = 0, charIdx = 0, deleting = false;
const roleEl = document.getElementById('role-text');

function typeRole() {
  const current = roles[roleIdx];
  if (!deleting) {
    charIdx++;
    roleEl.textContent = current.slice(0, charIdx);
    if (charIdx === current.length) {
      deleting = true;
      setTimeout(typeRole, 2000);
      return;
    }
    setTimeout(typeRole, 65);
  } else {
    charIdx--;
    roleEl.textContent = current.slice(0, charIdx);
    if (charIdx === 0) {
      deleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      setTimeout(typeRole, 400);
      return;
    }
    setTimeout(typeRole, 35);
  }
}
setTimeout(typeRole, 1800);

/* ─── Parallax blobs on scroll ──────────────────────────────── */
const blob1 = document.querySelector('.blob-1');
const blob2 = document.querySelector('.blob-2');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (blob1) blob1.style.transform = `translateY(${y * 0.12}px)`;
  if (blob2) blob2.style.transform = `translateY(${y * -0.08}px)`;
}, { passive: true });

/* ─── Footer year ────────────────────────────────────────────── */
const yearEl = document.getElementById('footer-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ─── Tech bubbles — random float ─────────────────────────────── */
document.querySelectorAll('.bubble').forEach((b, i) => {
  const delay = (i * 0.15) % 2;
  const dur   = 3 + (i % 3);
  b.style.animation = `bubbleFloat ${dur}s ${delay}s ease-in-out infinite alternate`;
});

// Inject keyframes dynamically
const style = document.createElement('style');
style.textContent = `
  @keyframes bubbleFloat {
    from { transform: translateY(0); }
    to   { transform: translateY(-6px); }
  }
`;
document.head.appendChild(style);

/* ─── Project card tilt effect ──────────────────────────────── */
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `translateY(-4px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ─── Ripple on primary buttons ─────────────────────────────── */
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', e => {
    const rect   = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position: absolute;
      width: 8px; height: 8px;
      background: rgba(255,255,255,.4);
      border-radius: 50%;
      left: ${e.clientX - rect.left - 4}px;
      top:  ${e.clientY - rect.top  - 4}px;
      transform: scale(0);
      pointer-events: none;
      transition: transform .5s, opacity .5s;
    `;
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    requestAnimationFrame(() => {
      ripple.style.transform = 'scale(40)';
      ripple.style.opacity   = '0';
    });
    setTimeout(() => ripple.remove(), 600);
  });
});

/* ─── Project Detail Modal ──────────────────────────────────── */
const modal      = document.getElementById('project-modal');
const modalClose = document.getElementById('modal-close');
const modalTitle = document.getElementById('modal-title');
const modalLabel = document.getElementById('modal-label');
const modalRole  = document.getElementById('modal-role');
const modalDur   = document.getElementById('modal-duration');
const modalTags  = document.getElementById('modal-tags');
const modalBody  = document.getElementById('modal-body');
const modalActs  = document.getElementById('modal-actions');

function openModal(card) {
  // Read data from card
  const title = card.querySelector('.project-title').textContent;
  const num   = card.querySelector('.project-num').textContent;
  const desc  = card.dataset.detailDesc || '';
  const role  = card.dataset.detailRole || '';
  const dur   = card.dataset.detailDuration || '';
  const gh    = card.dataset.detailGithub || '#';
  const live  = card.dataset.detailLive || '#';

  // Tags from card
  const tags = [...card.querySelectorAll('.project-stack .tag')].map(t => t.textContent);

  // Populate modal
  modalLabel.textContent = num;
  modalTitle.textContent = title;
  modalRole.textContent  = role;
  modalDur.textContent   = dur;

  // Tags
  modalTags.innerHTML = tags.map(t =>
    `<span class="tag">${t}</span>`
  ).join('');

  // Body (newlines from &#10;)
  modalBody.textContent = desc;

  // Action buttons
  modalActs.innerHTML = '';
  if (live && live !== '#') {
    modalActs.innerHTML += `<a href="${live}" target="_blank" rel="noopener" class="btn btn-primary">Live Demo →</a>`;
  }
  if (gh && gh !== '#') {
    modalActs.innerHTML += `<a href="${gh}" target="_blank" rel="noopener" class="btn btn-ghost">GitHub</a>`;
  }

  // Show
  modal.classList.add('active');
  document.body.classList.add('modal-open');
}

function closeModal() {
  modal.classList.remove('active');
  document.body.classList.remove('modal-open');
}

// Card click
document.querySelectorAll('.project-card[data-project]').forEach(card => {
  card.addEventListener('click', (e) => {
    // Don't open modal if clicking links inside
    if (e.target.closest('.icon-link')) return;
    openModal(card);
  });
});

// Close events
modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
});
