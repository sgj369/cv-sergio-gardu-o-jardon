/* ================================================================
   ui-sounds.js — Sonidos de interfaz sintetizados con Web Audio API
   Portafolio (index.html) & Tarjeta Digital (TD.html)
   Sin archivos de audio ni librerías externas.
   ================================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'sgj-ui-sounds';
  const HOVER_COOLDOWN_MS = 70;
  const REDUCED_MOTION_MQ = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  const FINE_POINTER_MQ = window.matchMedia
    ? window.matchMedia('(hover: hover) and (pointer: fine)')
    : { matches: false };

  let audioCtx = null;
  let noiseBuffer = null;
  let enabled = resolveInitialState();
  let lastHoverTime = 0;
  let lastHoveredEl = null;

  function resolveInitialState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'on') return true;
      if (saved === 'off') return false;
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }
    // Respetar prefers-reduced-motion: si está activo, sonidos apagados por defecto
    return !REDUCED_MOTION_MQ.matches;
  }

  function saveState(isOn) {
    try {
      localStorage.setItem(STORAGE_KEY, isOn ? 'on' : 'off');
    } catch (_) {
      // Ignorar errores de cuota o modo privado
    }
  }

  function getAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtx) {
      try {
        audioCtx = new AudioCtx();
      } catch (_) {
        return null;
      }
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    return audioCtx;
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
      return noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  /* ---------------------------------------------------------------
     1. CLICK SUAVECITO (botones, enlaces, tarjetas)
     --------------------------------------------------------------- */
  function playClick() {
    if (!enabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.042);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.052);
  }

  /* ---------------------------------------------------------------
     1b. HOVER SUTIL (tick apenas perceptible, solo mouse pointer: fine)
     --------------------------------------------------------------- */
  function playHover() {
    if (!enabled || !userHasInteracted || !FINE_POINTER_MQ.matches) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.02);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.028);
  }

  /* ---------------------------------------------------------------
     2. WHOOSH CORTO (transiciones de sección, abrir/cerrar, QR flip)
     --------------------------------------------------------------- */
  function playWhoosh(direction) {
    if (!enabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.14;
    const isClosing = direction === 'close';

    const source = ctx.createBufferSource();
    source.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.2, now);
    filter.frequency.setValueAtTime(isClosing ? 1150 : 340, now);
    filter.frequency.exponentialRampToValueAtTime(
      isClosing ? 320 : 1280,
      now + duration
    );

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration + 0.01);
  }

  /* ---------------------------------------------------------------
     3. POP DE CONFIRMACIÓN (copiar contacto, abrir WhatsApp/correo)
     --------------------------------------------------------------- */
  function playPop(force) {
    if (!enabled && !force) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Burbuja principal ascendente
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(480, now);
    osc1.frequency.exponentialRampToValueAtTime(760, now + 0.065);

    gain1.gain.setValueAtTime(0.0001, now);
    gain1.gain.linearRampToValueAtTime(0.075, now + 0.008);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.09);

    // Armónico suave de confirmación
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(960, now + 0.045);
    osc2.frequency.exponentialRampToValueAtTime(1040, now + 0.12);

    gain2.gain.setValueAtTime(0.0001, now + 0.045);
    gain2.gain.linearRampToValueAtTime(0.05, now + 0.055);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.045);
    osc2.stop(now + 0.145);
  }

  /* ---------------------------------------------------------------
     ACTUALIZACIÓN VISUAL DEL BOTÓN DE SONIDO
     --------------------------------------------------------------- */
  function updateToggleUI() {
    const btn = document.getElementById('sound-toggle-btn');
    if (!btn) return;

    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const labelOn =
      lang === 'en'
        ? 'Interface sounds enabled (click to mute)'
        : 'Sonidos de interfaz activados (clic para silenciar)';
    const labelOff =
      lang === 'en'
        ? 'Interface sounds muted (click to enable)'
        : 'Sonidos de interfaz desactivados (clic para activar)';

    btn.classList.toggle('is-muted', !enabled);
    btn.setAttribute('aria-pressed', String(enabled));
    btn.setAttribute('aria-label', enabled ? labelOn : labelOff);
    btn.title = enabled ? labelOn : labelOff;
  }

  function setEnabled(nextState) {
    enabled = Boolean(nextState);
    saveState(enabled);
    updateToggleUI();
    if (enabled) {
      playPop(true);
    }
  }

  function toggle() {
    setEnabled(!enabled);
  }

  /* ---------------------------------------------------------------
     DELEGACIÓN DE EVENTOS (click, whoosh, pop)
     --------------------------------------------------------------- */
  function setupDelegatedSounds() {
    // 1. Toggle de sonido
    const toggleBtn = document.getElementById('sound-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggle();
      });
    }

    // 2. Abrir / cerrar elementos <details> (Carta, Proyectos, Experiencia, etc.)
    document.querySelectorAll('details').forEach((detailsEl) => {
      detailsEl.addEventListener('toggle', () => {
        // Evitar sonar si todavía no hubo ningún gesto del usuario
        if (!audioCtx && !userHasInteracted) return;
        playWhoosh(detailsEl.open ? 'open' : 'close');
      });
    });

    // 3. Delegación global de clics
    document.addEventListener('click', (e) => {
      userHasInteracted = true;

      // Ignorar el botón de sonido (se maneja aparte)
      if (e.target.closest('#sound-toggle-btn')) return;

      // Ignorar <summary> porque ya dispara el evento 'toggle' en <details>
      if (e.target.closest('summary')) return;

      // Menú lateral expandir/contraer → whoosh
      const menuBtn = e.target.closest('#menu-toggle-btn');
      if (menuBtn) {
        const nav = document.getElementById('side-navbar');
        const willExpand = nav ? !nav.classList.contains('expanded') : true;
        playWhoosh(willExpand ? 'open' : 'close');
        return;
      }

      // Cambio de tema oscuro/claro → whoosh corto
      if (e.target.closest('#theme-toggle-btn')) {
        playWhoosh('open');
        return;
      }

      // Flip Avatar ↔ QR → whoosh
      if (e.target.closest('#avatar-container, #avatar-container-main')) {
        playWhoosh('open');
        return;
      }

      // Navegación a secciones internas (#perfil, #proyectos, etc.) → whoosh
      const navAnchor = e.target.closest('.side-navbar a[href^="#"]');
      if (navAnchor) {
        playWhoosh('open');
        return;
      }

      // Acciones de confirmación: copiar contacto/carta, compartir, WhatsApp, correo → pop
      const confirmTarget = e.target.closest(
        '#copy-link-btn, #copy-carta-btn-bottom, #share-btn, #share-button-main, ' +
          'a[href^="mailto:"], a[href*="wa.me"], .btn-whatsapp, .btn-email, .btn-email-rojo'
      );
      if (confirmTarget) {
        playPop();
        return;
      }

      // Botones, enlaces y tarjetas → click suavecito
      const interactive = e.target.closest(
        'a, button, .skill-group, .card'
      );
      if (interactive) {
        playClick();
      }
    });

    // 4. Hover sutil solo con mouse real (pointer: fine), con throttle y sin repetir en el mismo elemento
    document.addEventListener(
      'pointerover',
      (e) => {
        if (e.pointerType !== 'mouse' || !FINE_POINTER_MQ.matches) return;

        const target = e.target.closest(
          'a, button, summary, .skill-group, .card'
        );

        if (!target) {
          lastHoveredEl = null;
          return;
        }

        if (target === lastHoveredEl) return;

        // Evita sonar de nuevo al salir de un botón/enlace hijo hacia su propia tarjeta padre
        if (lastHoveredEl && target.contains(lastHoveredEl)) {
          lastHoveredEl = target;
          return;
        }

        lastHoveredEl = target;

        const nowMs = performance.now();
        if (nowMs - lastHoverTime < HOVER_COOLDOWN_MS) return;
        lastHoverTime = nowMs;

        playHover();
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerleave',
      () => {
        lastHoveredEl = null;
      },
      { passive: true }
    );
  }

  let userHasInteracted = false;

  // Primer gesto del usuario (teclado o puntero) desbloquea el AudioContext
  function markUserGesture() {
    userHasInteracted = true;
    if (enabled) {
      getAudioContext();
    }
  }

  window.addEventListener('pointerdown', markUserGesture, { once: true, passive: true });
  window.addEventListener('keydown', markUserGesture, { once: true, passive: true });

  // Escuchar cambios en prefers-reduced-motion si el usuario no fijó preferencia manual
  if (REDUCED_MOTION_MQ.addEventListener) {
    REDUCED_MOTION_MQ.addEventListener('change', (e) => {
      try {
        if (!localStorage.getItem(STORAGE_KEY)) {
          enabled = !e.matches;
          updateToggleUI();
        }
      } catch (_) {}
    });
  }

  // API pública ligera
  window.UISounds = {
    click: playClick,
    hover: playHover,
    whoosh: playWhoosh,
    pop: playPop,
    toggle,
    setEnabled,
    isEnabled: () => enabled,
    updateToggleUI,
  };

  document.addEventListener('DOMContentLoaded', () => {
    updateToggleUI();
    setupDelegatedSounds();
  });
})();
