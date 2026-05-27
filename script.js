(function () {
  'use strict';

  /* ============================================
     CONFIGURATION
     ============================================ */
  const CONFIG = {
    particlesPerBatch: 2,
    particleInterval: 400,
    particleSymbols: ['♥', '✿', '❤', '❀', '🌸'],
  };

  /* ============================================
     AUDIO PLAYER (HTML5)
     ============================================ */
  const audio = document.getElementById('bg-music');
  audio.loop = true;
  const targetVolume = 0.30;
  audio.volume = targetVolume;

  const audioPath = 'musica.mp3';
  const startSeconds = 76;
  let isPlaying = false;
  let audioReady = false;

  let hasSeeked = false;
  let fadeInterval = null;

  function startFadeIn() {
    if (fadeInterval) {
      clearInterval(fadeInterval);
    }
    const steps = 24;
    const stepMs = 125;
    let step = 0;
    audio.volume = 0;
    fadeInterval = setInterval(function () {
      step++;
      audio.volume = Math.min(targetVolume, (step / steps) * targetVolume);
      if (step >= steps) {
        clearInterval(fadeInterval);
        fadeInterval = null;
        audio.volume = targetVolume;
      }
    }, stepMs);
  }

  audio.addEventListener('loadedmetadata', function () {
    audio.currentTime = startSeconds;
  });

  audio.addEventListener('seeked', function () {
    if (!hasSeeked) {
      hasSeeked = true;
      audioReady = true;
    }
  });

  audio.addEventListener('canplaythrough', function () {
    if (!hasSeeked) {
      audio.currentTime = startSeconds;
    }
  });

  audio.addEventListener('error', function () {
    console.warn('No se pudo cargar el archivo de audio.');
  });

  audio.src = audioPath;
  audio.load();

  /* ============================================
     MUSIC BUTTON
     ============================================ */
  const musicBtn = document.getElementById('music-btn');
  const btnIcon = musicBtn.querySelector('.icon');
  const btnText = musicBtn.querySelector('.text');

  musicBtn.addEventListener('click', function (e) {
    createRipple(e, this);

    if (!audioReady) {
      btnText.textContent = 'Cargando...';
      return;
    }

    if (modal.classList.contains('active')) {
      hideModal();
      return;
    }

    audio.currentTime = startSeconds;
    startFadeIn();
    audio.play().then(function () {
      isPlaying = true;
      btnIcon.textContent = '💌';
      btnText.textContent = 'Cerrar mensaje';
      musicBtn.classList.add('playing');
      syncModalButton();
    }).catch(function (err) {
      console.warn('Error al reproducir:', err);
      btnText.textContent = 'Error al reproducir';
    });

    showModal();
  });

  function createRipple(event, button) {
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.classList.add('ripple');
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = event.clientX - rect.left - size / 2 + 'px';
    ripple.style.top = event.clientY - rect.top - size / 2 + 'px';
    button.appendChild(ripple);
    ripple.addEventListener('animationend', function () {
      ripple.remove();
    });
  }

  /* ============================================
     MODAL
     ============================================ */
  const modal = document.getElementById('message-modal');
  const modalClose = document.querySelector('.modal-close');

  function showModal() {
    modal.querySelector('.modal-content').scrollTop = 0;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (isPlaying) {
      audio.pause();
      isPlaying = false;
      btnIcon.textContent = '🎵';
      btnText.textContent = 'Presiona para ver el mensaje';
      musicBtn.classList.remove('playing');
      syncModalButton();
    }
  }

  modalClose.addEventListener('click', hideModal);
  modal.addEventListener('click', function (e) {
    if (e.target === this) hideModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      hideModal();
    }
  });

  /* ============================================
     MODAL MUSIC BUTTON
     ============================================ */
  const modalPauseBtn = document.getElementById('modal-pause-btn');
  const modalPauseIcon = modalPauseBtn.querySelector('.icon');
  const modalPauseText = modalPauseBtn.querySelector('.text');

  function syncModalButton() {
    if (isPlaying) {
      modalPauseIcon.textContent = '⏸';
      modalPauseText.textContent = 'Pausar música';
    } else {
      modalPauseIcon.textContent = '▶';
      modalPauseText.textContent = 'Reanudar música';
    }
  }

  modalPauseBtn.addEventListener('click', function (e) {
    e.stopPropagation();

    if (!audioReady) {
      return;
    }

    if (isPlaying) {
      audio.pause();
      isPlaying = false;
      btnIcon.textContent = '💌';
      btnText.textContent = 'Presiona para ver el mensaje';
      musicBtn.classList.remove('playing');
      syncModalButton();
    } else {
      audio.play().then(function () {
        isPlaying = true;
        btnIcon.textContent = '💌';
        btnText.textContent = 'Cerrar mensaje';
        musicBtn.classList.add('playing');
        syncModalButton();
      }).catch(function () {});
    }
  });

  /* ============================================
     PARTICLES
     ============================================ */
  const particlesContainer = document.getElementById('particles-container');

  function createParticle() {
    const symbol = CONFIG.particleSymbols[
      Math.floor(Math.random() * CONFIG.particleSymbols.length)
    ];
    const size = 14 + Math.random() * 16;
    const left = Math.random() * 100;
    const duration = 10 + Math.random() * 10;
    const delay = Math.random() * 5;
    const opacity = 0.15 + Math.random() * 0.25;

    const el = document.createElement('div');
    el.classList.add('particle');
    el.textContent = symbol;
    el.style.cssText = `
      left: ${left}%;
      font-size: ${size}px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      color: ${Math.random() > 0.5 ? '#ff6b9d' : '#c084fc'};
      opacity: ${opacity};
    `;

    particlesContainer.appendChild(el);

    // Remove after animation completes
    const totalTime = (duration + delay) * 1000;
    setTimeout(function () {
      if (el.parentNode) {
        el.remove();
      }
    }, totalTime + 500);
  }

  // Spawn particles periodically
  let particleIntervalId = null;

  function startParticles() {
    // Create initial batch
    for (let i = 0; i < 6; i++) {
      setTimeout(createParticle, i * 600);
    }
    particleIntervalId = setInterval(createParticle, CONFIG.particleInterval);
  }

  function stopParticles() {
    if (particleIntervalId) {
      clearInterval(particleIntervalId);
      particleIntervalId = null;
    }
  }

  /* ============================================
     SCROLL ANIMATIONS (Intersection Observer)
     ============================================ */
  function initScrollAnimations() {
    const els = document.querySelectorAll('.fade-in');
    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    els.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ============================================
     INIT
     ============================================ */
  document.addEventListener('DOMContentLoaded', function () {
    // Start floating particles
    startParticles();

    // Init scroll animations
    initScrollAnimations();

    // Preload audio
    audio.load();
  });

  // Cleanup on page unload
  window.addEventListener('beforeunload', function () {
    stopParticles();
    audio.pause();
    audio.src = '';
  });

})();
