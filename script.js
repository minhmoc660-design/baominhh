/* ==========================================================================
   ENCHANTED ROSE PORTFOLIO LOGIC & INTERACTION (script.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveal();
  initAmbientCanvas();
  initMagicCursor();
  initLightbox();
  initThemeToggle();
  initScrollTrigger();
  initActiveNavLinks();
  initSparkleTrail();
  initLetterFormSubmit();
  initMusicPlayer(); // Must be last – sets up music + prompt
});

/* ==========================================================================
   BACKGROUND MUSIC PLAYER (HTML5 Audio — works on any protocol incl. file://)
   ========================================================================== */
let bgMusic   = null;
let isPlaying = false;
let isMuted   = false;
let lastVolume = 50; // 0-100 scale for slider; divided by 100 for Audio API

function initMusicPlayer() {
  bgMusic = document.getElementById('bg-music');
  if (!bgMusic) return;

  bgMusic.volume = lastVolume / 100;

  // Sync vinyl / icons to real playback events
  bgMusic.addEventListener('play',  () => syncVinylUI(true));
  bgMusic.addEventListener('pause', () => syncVinylUI(false));
  bgMusic.addEventListener('ended', () => syncVinylUI(false));

  // Show helpful tip if Sofia The First Main Title Theme (Feat. Sofia).mp3 not found
  bgMusic.addEventListener('error', () => {
    const tip = document.getElementById('autoplay-tip');
    const p   = tip ? tip.querySelector('p') : null;
    if (p) p.innerHTML = 'Thêm file <b>Sofia The First Main Title Theme (Feat. Sofia).mp3</b> vào folder! 🎵';
    if (tip) tip.classList.add('show');
  });

  setupAudioControls();
  showAutoplayPrompt();

  // First body-click starts music (browser autoplay policy bypass)
  document.body.addEventListener('click', () => {
    if (!isPlaying) bgMusic.play().catch(() => {});
  }, { once: true });
}

function setupAudioControls() {
  const playPauseBtn = document.getElementById('play-pause-btn');
  const volumeSlider = document.getElementById('volume-slider');
  const muteBtn      = document.getElementById('mute-btn');
  if (!playPauseBtn) return;

  volumeSlider.value = lastVolume;
  playPauseBtn.addEventListener('click', togglePlay);

  const heroVinylContainer = document.getElementById('hero-vinyl-container');
  if (heroVinylContainer) {
    heroVinylContainer.addEventListener('click', togglePlay);
  }

  volumeSlider.addEventListener('input', (e) => {
    const vol = parseInt(e.target.value);
    lastVolume = vol;
    if (bgMusic) bgMusic.volume = vol / 100;
    if (vol > 0) { bgMusic.muted = false; isMuted = false; }
    updateVolumeIcon(vol);
  });

  muteBtn.addEventListener('click', () => {
    if (!bgMusic) return;
    if (isMuted) {
      bgMusic.muted = false;
      bgMusic.volume = lastVolume / 100;
      volumeSlider.value = lastVolume;
      isMuted = false;
      updateVolumeIcon(lastVolume);
    } else {
      bgMusic.muted = true;
      volumeSlider.value = 0;
      isMuted = true;
      updateVolumeIcon(0);
    }
  });
}

function togglePlay() {
  if (!bgMusic) return;
  const tip = document.getElementById('autoplay-tip');
  if (tip) tip.classList.remove('show');
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
  } else {
    bgMusic.pause();
  }
}

function syncVinylUI(playing) {
  isPlaying = playing;
  const vinylDisc = document.getElementById('vinyl-disc');
  const heroVinyl = document.getElementById('hero-vinyl');
  const playIcon  = document.getElementById('play-icon');
  if (playing) {
    if (vinylDisc) { vinylDisc.classList.add('playing');    vinylDisc.style.animationPlayState = 'running'; }
    if (heroVinyl) { heroVinyl.classList.add('spinning');   heroVinyl.style.animationPlayState = 'running'; }
    if (playIcon)   playIcon.className = 'fa-solid fa-pause';
  } else {
    if (vinylDisc) { vinylDisc.classList.remove('playing'); vinylDisc.style.animationPlayState = 'paused'; }
    if (heroVinyl) { heroVinyl.classList.remove('spinning'); heroVinyl.style.animationPlayState = 'paused'; }
    if (playIcon)   playIcon.className = 'fa-solid fa-play';
  }
}

function updateVolumeIcon(volume) {
  const muteBtn = document.getElementById('mute-btn');
  if (!muteBtn) return;
  if (volume == 0 || isMuted) {
    muteBtn.className = 'fa-solid fa-volume-xmark volume-icon';
  } else if (volume < 40) {
    muteBtn.className = 'fa-solid fa-volume-low volume-icon';
  } else {
    muteBtn.className = 'fa-solid fa-volume-high volume-icon';
  }
}

function showAutoplayPrompt() {
  const tip = document.getElementById('autoplay-tip');
  if (!tip) return;
  setTimeout(() => { if (!isPlaying) tip.classList.add('show'); }, 1500);
  const widget = document.getElementById('audio-widget');
  if (widget) widget.addEventListener('click', () => tip.classList.remove('show'));
}

// no-op — kept for compatibility
function initAutoplayPrompt() {}

/* ==========================================================================
   LIGHT & DARK MODE TOGGLE
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const icon = document.getElementById('theme-icon');
  const body = document.body;

  // Check saved theme
  const savedTheme = localStorage.getItem('theme') || 'light';
  setTheme(savedTheme);

  toggleBtn.addEventListener('click', () => {
    const isDark = body.classList.contains('theme-dark');
    setTheme(isDark ? 'light' : 'dark');
  });

  function setTheme(theme) {
    if (theme === 'dark') {
      body.classList.remove('theme-light');
      body.classList.add('theme-dark');
      icon.className = 'fa-solid fa-sun';
      localStorage.setItem('theme', 'dark');
    } else {
      body.classList.remove('theme-dark');
      body.classList.add('theme-light');
      icon.className = 'fa-solid fa-moon';
      localStorage.setItem('theme', 'light');
    }
  }
}

/* ==========================================================================
   SCROLL TO EXPLORE INDICATOR
   ========================================================================== */
function initScrollTrigger() {
  const trigger = document.getElementById('scroll-trigger');
  const target = document.getElementById('education-work');
  if (trigger && target) {
    trigger.addEventListener('click', () => {
      target.scrollIntoView({ behavior: 'smooth' });
    });
  }
}

/* ==========================================================================
   ACTIVE NAVIGATION LINKS ON SCROLL & SMOOTH SCROLL OFFSET
   ========================================================================== */
function initActiveNavLinks() {
  const sections = document.querySelectorAll('header, section');
  const navLinks = document.querySelectorAll('.nav-link');

  const highlightNav = () => {
    let scrollPos = window.scrollY || document.documentElement.scrollTop;

    sections.forEach(section => {
      const top = section.offsetTop - 120;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  // Add click listener to links for smooth scroll with custom offset
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        const offset = 100; // nav height offset
        const targetPos = targetSection.offsetTop - offset;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  });

  window.addEventListener('scroll', highlightNav);
  highlightNav();
}

/* ==========================================================================
   BLING BLING: Sparkling Cursor Trail
   ========================================================================== */
function initSparkleTrail() {
  let lastX = 0;
  let lastY = 0;
  const threshold = 12; // Spawning gap in pixels

  // Active check for mousemove
  document.addEventListener('mousemove', (e) => {
    const distance = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (distance > threshold) {
      spawnSparkle(e.clientX, e.clientY);
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  function spawnSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.className = 'cursor-sparkle';

    // Random star / sparkle character
    const symbols = ['✦', '✧', '★', '❈', '✿'];
    sparkle.innerText = symbols[Math.floor(Math.random() * symbols.length)];

    // Random offsets
    const size = Math.random() * 8 + 8; // 8px to 16px
    const rotation = Math.random() * 360;
    // Set colors: gold or rose pink
    const colors = ['var(--gold-accent)', 'var(--rose-accent)', '#ffffff'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    sparkle.style.left = x + 'px';
    sparkle.style.top = y + 'px';
    sparkle.style.fontSize = size + 'px';
    sparkle.style.color = color;
    sparkle.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;

    document.body.appendChild(sparkle);

    // Remove element after CSS transition animation ends
    setTimeout(() => {
      sparkle.remove();
    }, 600);
  }
}

/* ==========================================================================
   CONTACT LETTER FORM SUBMISSION
   ========================================================================== */
function initLetterFormSubmit() {
  const form = document.getElementById('contact-letter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('form-name').value;
    const email = document.getElementById('form-email').value;
    const story = document.getElementById('form-story').value;

    // Symmetrical confirmation alert in local language
    alert(`Cảm ơn ${name}!\nThư của bạn đã được gửi thành công. Tôi sẽ đọc câu chuyện của bạn sớm nhất và phản hồi qua email: ${email}.`);
    
    // Clear the form
    form.reset();
  });
}

/* ==========================================================================
   AMBIENT CANVAS: Falling Rose Petals & Golden Sparkles
   ========================================================================== */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  
  // Resize canvas handler
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const maxParticles = 60; // 25 petals, 35 sparkles

  class Petal {
    constructor() {
      this.reset();
      this.y = Math.random() * height; // Distribute vertically at start
    }

    reset() {
      this.x = Math.random() * width;
      this.y = -20;
      this.size = Math.random() * 8 + 6; // Petal size
      this.speedY = Math.random() * 0.8 + 0.6; // Vertical fall speed
      this.speedX = Math.random() * 1.5 - 0.75; // Sideways sway speed
      this.wobble = Math.random() * Math.PI;
      this.wobbleSpeed = Math.random() * 0.02 + 0.01;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.01;
      // Soft rose shades
      const r = Math.floor(Math.random() * 40) + 180; // 180 - 220
      const g = Math.floor(Math.random() * 40) + 80;  // 80 - 120
      const b = Math.floor(Math.random() * 40) + 100; // 100 - 140
      this.color = `rgba(${r}, ${g}, ${b}, ${Math.random() * 0.4 + 0.45})`;
    }

    update() {
      this.y += this.speedY;
      this.wobble += this.wobbleSpeed;
      this.x += this.speedX + Math.sin(this.wobble) * 0.4;
      this.rotation += this.rotationSpeed;
      
      // Reset if fell past bottom or off sides
      if (this.y > height + 20 || this.x < -20 || this.x > width + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      
      // Draw a curved rose petal shape
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-this.size, -this.size / 2, -this.size, this.size, 0, this.size * 1.3);
      ctx.bezierCurveTo(this.size, this.size, this.size, -this.size / 2, 0, 0);
      ctx.fillStyle = this.color;
      ctx.shadowColor = 'rgba(143, 61, 77, 0.1)';
      ctx.shadowBlur = 4;
      ctx.fill();
      ctx.restore();
    }
  }

  class Sparkle {
    constructor() {
      this.reset();
      this.y = Math.random() * height;
    }

    reset() {
      this.x = Math.random() * width;
      this.y = -10;
      this.size = Math.random() * 1.8 + 0.6;
      this.speedY = Math.random() * 0.5 + 0.3;
      this.speedX = Math.random() * 0.4 - 0.2;
      this.alpha = Math.random() * 0.5 + 0.2;
      this.pulseSpeed = Math.random() * 0.02 + 0.01;
      this.pulseVal = Math.random() * Math.PI;
      // Gold and soft pink colors
      this.isGold = Math.random() > 0.4;
      this.color = this.isGold 
        ? `rgba(212, 175, 55, ` // Gold base
        : `rgba(217, 165, 179, `; // Rose accent base
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      this.pulseVal += this.pulseSpeed;
      this.currentAlpha = Math.max(0, this.alpha + Math.sin(this.pulseVal) * 0.2);

      if (this.y > height + 10 || this.x < -10 || this.x > width + 10) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color + this.currentAlpha + ')';
      if (this.isGold) {
        ctx.shadowColor = 'rgba(212, 175, 55, 0.6)';
        ctx.shadowBlur = 6;
      } else {
        ctx.shadowColor = 'rgba(217, 165, 179, 0.4)';
        ctx.shadowBlur = 4;
      }
      ctx.fill();
      // Reset shadows for optimization
      ctx.shadowBlur = 0;
    }
  }

  // Populate particles array
  for (let i = 0; i < maxParticles; i++) {
    if (i % 2 === 0) {
      particles.push(new Petal());
    } else {
      particles.push(new Sparkle());
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    
    requestAnimationFrame(animate);
  }
  
  animate();
}

/* ==========================================================================
   SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.scroll-reveal');
  
  const revealOnScroll = () => {
    const triggerBottom = window.innerHeight * 0.92;
    
    revealElements.forEach(el => {
      const boxTop = el.getBoundingClientRect().top;
      
      if (boxTop < triggerBottom) {
        el.classList.add('active');
      }
    });
  };
  
  window.addEventListener('scroll', revealOnScroll);
  // Trigger once initially to check elements already in view
  setTimeout(revealOnScroll, 100);
}

/* ==========================================================================
   MAGIC CURSOR GLOW (Desktop Only)
   ========================================================================== */
function initMagicCursor() {
  const cursor = document.getElementById('magic-cursor');
  if (!cursor) return;

  // Only run if not on a touch device
  if (window.matchMedia("(any-hover: hover)").matches) {
    document.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    });

    // Make glow pulse on hover over interactive elements
    const hoverables = document.querySelectorAll('a, button, .project-card, .hobby-card, .hero-vinyl-container, .letter-input, .letter-textarea');
    hoverables.forEach(item => {
      item.addEventListener('mouseenter', () => {
        cursor.style.width = '380px';
        cursor.style.height = '380px';
      });
      item.addEventListener('mouseleave', () => {
        cursor.style.width = '300px';
        cursor.style.height = '300px';
      });
    });
  } else {
    // Hide glow cursor on touch devices
    cursor.style.display = 'none';
  }
}

/* ==========================================================================
   LIGHTBOX MODAL FOR IMAGE VIEWING
   ========================================================================== */
function initLightbox() {
  const modal = document.getElementById('lightbox-modal');
  const modalImg = document.getElementById('lightbox-img');
  const captionText = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('close-lightbox');
  
  // Click handler on projects (click image wrapper to expand)
  const projectWrappers = document.querySelectorAll('.project-img-wrapper');
  projectWrappers.forEach(wrapper => {
    wrapper.addEventListener('click', () => {
      const img = wrapper.querySelector('.project-img');
      const title = wrapper.closest('.project-card').querySelector('h3').innerText;
      openLightbox(img.src, title);
    });
  });

  // Click handler on hobbies (click image wrapper to expand)
  const hobbyCards = document.querySelectorAll('.hobby-card:not(.quote-card)');
  hobbyCards.forEach(card => {
    const wrapper = card.querySelector('.hobby-img-wrapper');
    if (wrapper) {
      wrapper.style.cursor = 'pointer';
      // Add zoom overlay programmatically for symmetry if not already exists
      let overlay = wrapper.querySelector('.project-overlay');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'project-overlay';
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.3s ease';
        overlay.innerHTML = '<span class="project-zoom"><i class="fa-solid fa-magnifying-glass-plus"></i></span>';
        wrapper.appendChild(overlay);
        
        wrapper.addEventListener('mouseenter', () => overlay.style.opacity = '1');
        wrapper.addEventListener('mouseleave', () => overlay.style.opacity = '0');
      }
      
      wrapper.addEventListener('click', () => {
        const img = card.querySelector('.hobby-img');
        const title = card.querySelector('h3').innerText;
        openLightbox(img.src, title);
      });
    }
  });

  function openLightbox(src, caption) {
    modal.style.display = 'block';
    // Force a reflow for transition
    modal.offsetHeight;
    modal.classList.add('show');
    modalImg.src = src;
    captionText.innerHTML = caption;
    document.body.style.overflow = 'hidden'; // Stop background scrolling
  }

  // Close functions
  function closeLightbox() {
    modal.classList.remove('show');
    setTimeout(() => {
      modal.style.display = 'none';
      modalImg.src = '';
      captionText.innerHTML = '';
      document.body.style.overflow = '';
    }, 300);
  }

  closeBtn.addEventListener('click', closeLightbox);
  
  // Close when clicking outside the image
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === captionText) {
      closeLightbox();
    }
  });

  // Esc key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('show')) {
      closeLightbox();
    }
  });
}
