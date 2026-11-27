/**
 * PORTOSOSMED - Dynamic Portfolio Application Logic for Muhammad Fahrizal
 * Features Instagram proof links for Experience, Clean Box Links for Projects, Skills, Certifications & Theme Switcher.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  loadPortfolioData();
  initFormHandler();
});

/* ==========================================================================
   1. Theme Controller (Dark / Light Mode)
   ========================================================================== */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = themeToggleBtn ? themeToggleBtn.querySelector('i') : null;
  
  const savedTheme = localStorage.getItem('portfolio-theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  const activeTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', activeTheme);
  if (themeIcon) updateThemeIcon(activeTheme, themeIcon);
  
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('portfolio-theme', newTheme);
      if (themeIcon) updateThemeIcon(newTheme, themeIcon);
    });
  }
}

function updateThemeIcon(theme, iconElement) {
  if (theme === 'dark') {
    iconElement.className = 'fas fa-sun';
    iconElement.style.color = '#f59e0b';
  } else {
    iconElement.className = 'fas fa-moon';
    iconElement.style.color = '#3b82f6';
  }
}

/* ==========================================================================
   2. Navigation & Smooth Scroll
   ========================================================================== */
function initNavigation() {
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');
  const links = document.querySelectorAll('.nav-link');
  
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.className = navLinks.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
      }
    });
  }
  
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks) navLinks.classList.remove('active');
      if (mobileToggle) {
        const mobileIcon = mobileToggle.querySelector('i');
        if (mobileIcon) mobileIcon.className = 'fas fa-bars';
      }
      
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
  
  // Active Navigation Scroll Detector
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 150;
      const sectionId = current.getAttribute('id');
      const navTarget = document.querySelector(`.nav-link[href*="${sectionId}"]`);
      
      if (navTarget && scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        links.forEach(l => l.classList.remove('active'));
        navTarget.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   3. Dynamic Data Loader & Renderer
   ========================================================================== */
async function loadPortfolioData() {
  let data = window.CV_DATA;

  if (!data) {
    try {
      const response = await fetch('cv_data_model.json');
      if (response.ok) {
        data = await response.json();
      }
    } catch (err) {
      console.log('Using local embedded data model.');
    }
  }

  if (!data) return;

  renderPersonalInfo(data.personal_info);
  renderExperiences(data.experiences);
  renderProjects(data.projects);
  renderSkills(data.skills);
  renderCertifications(data.certifications);
  initModalLightbox();
}

function renderPersonalInfo(info) {
  if (!info) return;

  const nameEl = document.getElementById('hero-name');
  if (nameEl && info.name) nameEl.textContent = info.name;

  const titleEl = document.getElementById('hero-title-text');
  if (titleEl && info.title) titleEl.textContent = info.title;

  const bioEl = document.querySelector('.hero-bio');
  if (bioEl && info.bio) bioEl.textContent = info.bio;

  const cvBtn = document.getElementById('btn-cv-pdf');
  if (cvBtn && info.cv_pdf_link) cvBtn.href = info.cv_pdf_link;
}

function renderExperiences(experiences) {
  const container = document.getElementById('experience-timeline');
  if (!container || !experiences) return;
  
  container.innerHTML = '';
  
  experiences.forEach(exp => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    
    const skillChips = exp.skills
      ? exp.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')
      : '';
      
    const igLink = exp.bukti_ig_link;
    const igLabel = exp.bukti_label || 'Bukti tersedia saat diminta';

    item.innerHTML = `
      <div class="timeline-node"></div>
      <div class="timeline-content">
        <div class="timeline-header">
          <h3 class="company-name">${exp.company}</h3>
          <span class="period-badge">${exp.period}</span>
        </div>
        <div class="role-title">${exp.role}</div>
        <p class="timeline-desc">${exp.description}</p>
        <div class="skill-tags">${skillChips}</div>
        ${igLink ? `<a href="${igLink}" target="_blank" rel="noopener noreferrer" class="btn-ig-proof" title="Lihat bukti kerja di ${igLabel}">
          <i class="fab fa-instagram"></i><span>${igLabel}</span>
          <i class="fas fa-external-link-alt" style="font-size:0.75rem;"></i>
        </a>` : `<span class="internal-proof"><i class="fas fa-shield-alt"></i> ${igLabel}</span>`}
      </div>
    `;
    
    container.appendChild(item);
  });
}

function renderProjects(projects) {
  const container = document.getElementById('projects-grid');
  if (!container || !projects) return;

  container.innerHTML = '';

  projects.forEach(proj => {
    const card = document.createElement('div');
    card.className = 'project-card';

    const tags = proj.tags
      ? proj.tags.map(t => `<span class="project-tag">${t}</span>`).join('')
      : '';

    const projLink = proj.bukti_ig_link;
    const projLabel = proj.bukti_label || 'Buka bukti proyek';

    let iconClass = 'fas fa-external-link-alt';
    if (projLink && projLink.includes('drive.google.com')) {
      iconClass = 'fab fa-google-drive';
    } else if (projLink && projLink.includes('github.com')) {
      iconClass = 'fab fa-github';
    } else if (projLink && projLink.includes('github.io')) {
      iconClass = 'fas fa-globe';
    }

    card.innerHTML = `
      <div class="project-card-header">
        <span class="project-number">${proj.number}</span>
        <div class="project-title-wrap">
          <h3 class="project-title">${proj.title}</h3>
          <span class="project-role">${proj.role}</span>
        </div>
      </div>

      ${proj.image ? `<figure class="project-evidence">
        <img src="${proj.image}" alt="${proj.image_alt || `Dokumentasi ${proj.title}`}" loading="lazy">
        ${proj.image_caption ? `<figcaption>${proj.image_caption}</figcaption>` : ''}
      </figure>` : ''}

      <div class="project-tags-row">${tags}</div>

      <div class="project-details-grid">
        <div class="project-detail-box">
          <span class="detail-label">Permasalahan</span>
          <p class="detail-val">${proj.problem}</p>
        </div>
        <div class="project-detail-box">
          <span class="detail-label">Analisis & Solusi</span>
          <p class="detail-val">${proj.solution}</p>
        </div>
      </div>

      <div class="project-card-footer">
        ${projLink ? `<a href="${projLink}" target="_blank" rel="noopener noreferrer" class="btn-project-link">
          <i class="${iconClass}"></i><span>${projLabel}</span>
          <i class="fas fa-arrow-up-right-from-square" style="font-size:0.75rem;"></i>
        </a>` : `<span class="project-proof-note"><i class="fas fa-lock"></i> ${projLabel}</span>`}
      </div>
    `;

    container.appendChild(card);
  });
}

function renderSkills(skillsCategories) {
  const container = document.getElementById('skills-grid');
  if (!container || !skillsCategories) return;
  
  container.innerHTML = '';
  
  skillsCategories.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'skill-card';
    
    const skillItems = cat.items.map(item => `
      <div class="skill-item">
        <div class="skill-info">
          <span>${item.name}</span>
          <span>${item.level}%</span>
        </div>
        <div class="skill-bar-bg">
          <div class="skill-bar-fill" style="width: ${item.level}%;"></div>
        </div>
      </div>
    `).join('');
    
    card.innerHTML = `
      <h3 class="skill-card-title">
        <i class="fas fa-layer-group"></i>
        ${cat.category}
      </h3>
      <div class="skill-list">
        ${skillItems}
      </div>
    `;
    
    container.appendChild(card);
  });
}

function renderCertifications(certs) {
  const container = document.getElementById('certs-grid');
  if (!container || !certs) return;
  
  container.innerHTML = '';
  
  certs.forEach(cert => {
    const card = document.createElement('div');
    card.className = 'cert-card';
    
    card.innerHTML = `
      <div class="cert-img-wrapper" data-img="${cert.image}" data-title="${cert.title}">
        <img src="${cert.image}" alt="${cert.title}" loading="lazy">
        <div class="cert-overlay">
          <i class="fas fa-search-plus"></i>
        </div>
      </div>
      <div class="cert-body">
        <h4 class="cert-title">${cert.title}</h4>
        <div class="cert-issuer">${cert.issuer}</div>
        <div class="cert-footer">
          <span><i class="far fa-calendar-alt"></i> ${cert.date}</span>
          <span><i class="fas fa-award" style="color:var(--accent-primary)"></i> Verifikasi</span>
        </div>
      </div>
    `;
    
    container.appendChild(card);
  });
}

/* ==========================================================================
   4. Certificate Lightbox Modal
   ========================================================================== */
function initModalLightbox() {
  const modal = document.getElementById('cert-modal');
  const modalImg = document.getElementById('modal-img');
  const modalCaption = document.getElementById('modal-caption');
  const modalClose = document.getElementById('modal-close');
  
  if (!modal) return;
  
  document.addEventListener('click', (e) => {
    const wrapper = e.target.closest('.cert-img-wrapper');
    if (wrapper) {
      const imgSrc = wrapper.getAttribute('data-img');
      const title = wrapper.getAttribute('data-title');
      
      modalImg.src = imgSrc;
      modalImg.alt = title;
      modalCaption.textContent = title;
      modal.classList.add('active');
    }
  });
  
  if (modalClose) {
    modalClose.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });
}

/* ==========================================================================
   5. Form Interactive Handler
   ========================================================================== */
function initFormHandler() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();
    const subject = encodeURIComponent(`Peluang kerja untuk Muhammad Fahrizal — dari ${name}`);
    const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`);

    btn.innerHTML = `<i class="fas fa-envelope"></i> Membuka email...`;
    window.location.href = `mailto:fahrizal55250@gmail.com?subject=${subject}&body=${body}`;
    setTimeout(() => { btn.innerHTML = `<span>Kirim Pesan</span><i class="fas fa-paper-plane"></i>`; }, 800);
  });
}
