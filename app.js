// URL de Google Apps Script configurada
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzpsSD5cqZfC9AufchYHLqIBaK8ibaBCzACugLjpcUC4RvgM27AT2IRP0RU4C9OrqGo/exec";

document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons();

  // --- A. PORTADA CINEMATOGRÁFICA FULL-SCREEN: EFECTO 3D, CHISPAS Y BOTÓN INFERIOR ---
  const coverBottomBar = document.getElementById("cover-bottom-bar");
  const overlay = document.getElementById("welcome-overlay");
  const portrait3D = document.getElementById("portrait-3d");
  const enterBtn = document.getElementById("enter-btn");
  const mainInvitation = document.getElementById("main-invitation");
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicIcon = document.getElementById("music-icon");
  let isPlaying = false;
  let coverActive = true;

  // Aparece suavemente el botón inferior después de 1.35 segundos para que la foto brille sola primero
  setTimeout(() => {
    coverBottomBar.classList.add("visible");
  }, 1350);

  // Efecto Parallax 3D suave en toda la escena al mover el mouse o inclinar el celular
  overlay.addEventListener("mousemove", (e) => {
    if (!coverActive) return;
    const xPct = (e.clientX / window.innerWidth - 0.5) * 2;
    const yPct = (e.clientY / window.innerHeight - 0.5) * 2;
    portrait3D.style.transform = `translate3d(${xPct * -10}px, ${yPct * -8}px, 0) rotateY(${xPct * 3}deg) rotateX(${-yPct * 3}deg)`;
  });

  overlay.addEventListener("mouseleave", () => {
    portrait3D.style.transform = "translate3d(0, 0, 0) rotateY(0deg) rotateX(0deg)";
  });

  window.addEventListener("deviceorientation", (e) => {
    if (!coverActive || e.gamma === null || e.beta === null) return;
    const tiltX = Math.max(-15, Math.min(15, e.gamma)) / 15;
    const tiltY = Math.max(-15, Math.min(15, e.beta - 45)) / 15;
    portrait3D.style.transform = `translate3d(${tiltX * -12}px, ${tiltY * -10}px, 0) rotateY(${tiltX * 3.5}deg) rotateX(${-tiltY * 3.5}deg)`;
  });

  // Lienzo de chispas/brasas doradas y carmesí en toda la pantalla de portada
  const sparksCanvas = document.getElementById("cover-sparks-canvas");
  const sCtx = sparksCanvas.getContext("2d");
  let coverSparks = [];

  function resizeSparks() {
    sparksCanvas.width = window.innerWidth;
    sparksCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeSparks);
  resizeSparks();

  function spawnSpark(x, y, burst = false) {
    const isGold = Math.random() > 0.55;
    return {
      x: x !== undefined ? x : Math.random() * sparksCanvas.width,
      y: y !== undefined ? y : sparksCanvas.height + Math.random() * 60,
      r: burst ? Math.random() * 3 + 1 : Math.random() * 2.5 + 0.7,
      vx: burst ? (Math.random() - 0.5) * 5 : (Math.random() - 0.5) * 0.85,
      vy: burst ? (Math.random() - 0.7) * 5 : -(Math.random() * 1.4 + 0.5),
      alpha: burst ? 1 : Math.random() * 0.8 + 0.25,
      decay: burst ? Math.random() * 0.024 + 0.014 : 0.0022,
      color: isGold ? "253, 230, 138" : "239, 68, 68",
      glow: isGold ? "#d4af37" : "#dc2626"
    };
  }

  for (let i = 0; i < 65; i++) {
    const sp = spawnSpark();
    sp.y = Math.random() * sparksCanvas.height;
    coverSparks.push(sp);
  }

  overlay.addEventListener("pointerdown", (e) => {
    if (!coverActive) return;
    for (let i = 0; i < 18; i++) {
      coverSparks.push(spawnSpark(e.clientX, e.clientY, true));
    }
  });

  function animateCoverSparks() {
    if (!coverActive) return;
    sCtx.clearRect(0, 0, sparksCanvas.width, sparksCanvas.height);

    for (let i = coverSparks.length - 1; i >= 0; i--) {
      const p = coverSparks[i];
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.4;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y < -15) {
        if (coverSparks.length <= 68) {
          coverSparks[i] = spawnSpark();
        } else {
          coverSparks.splice(i, 1);
        }
        continue;
      }

      sCtx.beginPath();
      sCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      sCtx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      sCtx.shadowBlur = 13;
      sCtx.shadowColor = p.glow;
      sCtx.fill();
    }
    requestAnimationFrame(animateCoverSparks);
  }
  animateCoverSparks();

  // Transición fluida de la portada hacia la invitación
  enterBtn.addEventListener("click", () => {
    coverActive = false;
    overlay.classList.add("cover-exit");
    mainInvitation.classList.remove("invitation-locked");
    mainInvitation.classList.add("invitation-active");

    setTimeout(() => {
      document.querySelectorAll(".reveal-item").forEach((el, idx) => {
        setTimeout(() => el.classList.add("is-visible"), idx * 140);
      });
    }, 250);

    confetti({
      particleCount: 100,
      spread: 85,
      origin: { y: 0.6 },
      colors: ["#dc2626", "#ef4444", "#d4af37", "#fde68a", "#ffffff"]
    });

    bgMusic.volume = 0.4;
    bgMusic.play().then(() => {
      isPlaying = true;
      musicToggle.classList.remove("hidden");
    }).catch(() => {
      musicToggle.classList.add("hidden");
    });
  });

  musicToggle.addEventListener("click", () => {
    if (isPlaying) {
      bgMusic.pause();
      musicIcon.setAttribute("data-lucide", "volume-x");
    } else {
      bgMusic.play();
      musicIcon.setAttribute("data-lucide", "volume-2");
    }
    isPlaying = !isPlaying;
    lucide.createIcons();
  });

  // --- B. PARTÍCULAS / BRASAS CARMESÍ Y DORADAS FLOTANTES GLOBALES ---
  const canvas = document.getElementById("ember-canvas");
  const ctx = canvas.getContext("2d");
  let embers = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  for (let i = 0; i < 48; i++) {
    const isGold = Math.random() > 0.65;
    embers.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.3 + 0.6,
      speedY: Math.random() * 0.7 + 0.25,
      drift: (Math.random() - 0.5) * 0.45,
      alpha: Math.random() * 0.65 + 0.2,
      color: isGold ? "253, 230, 138" : "239, 68, 68",
      glow: isGold ? "#d4af37" : "#dc2626"
    });
  }

  function animateEmbers() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    embers.forEach((p) => {
      p.y -= p.speedY;
      p.x += p.drift;
      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.shadowBlur = 9;
      ctx.shadowColor = p.glow;
      ctx.fill();
    });
    requestAnimationFrame(animateEmbers);
  }
  animateEmbers();

  // --- C. EFECTO TILT 3D SUTIL EN LAS TARJETAS ---
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0px)";
    });
  });

  // --- D. CUENTA REGRESIVA EN VIVO (21 DE DICIEMBRE 2026 - 8:00 PM) ---
  const eventDate = new Date("2026-12-21T20:00:00").getTime();
  const secEl = document.getElementById("seconds");

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = eventDate - now;

    if (distance <= 0) {
      document.getElementById("days").textContent = "00";
      document.getElementById("hours").textContent = "00";
      document.getElementById("minutes").textContent = "00";
      secEl.textContent = "00";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById("days").textContent = String(days).padStart(2, "0");
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    secEl.textContent = String(seconds).padStart(2, "0");

    secEl.classList.add("tick");
    setTimeout(() => secEl.classList.remove("tick"), 220);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --- E. LIMITANTE DE FECHA (SÁBADO 19 DE DICIEMBRE 2026 - 12:00 PM) + WIZARD RSVP ---
  const RSVP_DEADLINE = new Date("2026-12-19T12:00:00").getTime();
  const step1ContinueBtn = document.getElementById("step1-continue-btn");
  const step1BtnLabel = document.getElementById("step1-btn-label");
  const step1BtnIcon = document.getElementById("step1-btn-icon");
  const deadlineSideNote = document.getElementById("deadline-side-note");

  function checkRsvpDeadline() {
    if (Date.now() >= RSVP_DEADLINE) {
      const activeStep = document.querySelector(".wizard-step.active");
      if (activeStep && activeStep.dataset.step !== "1" && activeStep.dataset.step !== "done") {
        goToStep(1);
      }
      if (nombreInput) {
        nombreInput.disabled = true;
        nombreInput.placeholder = "Registro cerrado";
      }
      if (step1ContinueBtn) {
        step1ContinueBtn.disabled = true;
        step1ContinueBtn.classList.add("btn-locked");
      }
      if (step1BtnLabel) {
        step1BtnLabel.textContent = "Ya no es posible confirmar asistencia";
      }
      if (step1BtnIcon) {
        step1BtnIcon.setAttribute("data-lucide", "lock");
      }
      if (deadlineSideNote) {
        deadlineSideNote.innerHTML = `<i data-lucide="clock" style="width:13px;height:13px;"></i><span>Plazo cerrado (Sáb 19 Dic · 12:00 PM)</span>`;
      }
      const submitBtnEl = document.getElementById("submit-btn");
      if (submitBtnEl) {
        submitBtnEl.disabled = true;
        submitBtnEl.classList.add("btn-locked");
      }
      lucide.createIcons();
      return true;
    }
    return false;
  }

  const steps = document.querySelectorAll(".wizard-step");
  const progressWrap = document.getElementById("wizard-progress-wrap");
  const livePassPreview = document.getElementById("live-pass-preview");
  const liveGuestName = document.getElementById("live-guest-name");
  const stepCounter = document.getElementById("step-counter");
  const stepPercent = document.getElementById("step-percent");
  const progressFill = document.getElementById("progress-fill");

  const nombreInput = document.getElementById("nombre");
  const asistenciaInput = document.getElementById("asistencia");
  const cancionInput = document.getElementById("cancion");
  const mensajeInput = document.getElementById("mensaje");

  const errorStep1 = document.getElementById("error-step-1");
  const errorStep2 = document.getElementById("error-step-2");
  const step2NextBtn = document.getElementById("step2-next-btn");
  const step4PrevBtn = document.getElementById("step4-prev-btn");

  // Actualiza el nombre en el boleto VIP en tiempo real
  nombreInput.addEventListener("input", () => {
    const val = nombreInput.value.trim();
    liveGuestName.textContent = val ? val : "Tu Nombre Aquí";
  });

  function goToStep(stepKey) {
    steps.forEach((s) => {
      s.classList.remove("active");
      if (String(s.dataset.step) === String(stepKey)) {
        s.classList.add("active");
      }
    });

    if (stepKey === "done") {
      progressWrap.classList.add("hidden");
      livePassPreview.classList.add("hidden");
      return;
    }

    progressWrap.classList.remove("hidden");
    livePassPreview.classList.remove("hidden");
    const num = Number(stepKey);
    const total = asistenciaInput.value === "No podré asistir" ? 3 : 4;
    const displayNum = (asistenciaInput.value === "No podré asistir" && num === 4) ? 3 : num;
    const pct = Math.round((displayNum / total) * 100);

    stepCounter.textContent = `Paso ${displayNum} de ${total}`;
    stepPercent.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;

    if (num === 1 && !nombreInput.disabled) setTimeout(() => nombreInput.focus(), 150);
    if (num === 3) setTimeout(() => cancionInput.focus(), 150);
    if (num === 4) setTimeout(() => mensajeInput.focus(), 150);
  }

  nombreInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (checkRsvpDeadline()) return;
      document.querySelector('[data-step="1"] .next-step-btn').click();
    }
  });

  cancionInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      goToStep(4);
    }
  });

  checkRsvpDeadline();
  setInterval(checkRsvpDeadline, 10000);

  document.querySelectorAll(".next-step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (checkRsvpDeadline()) return;
      const currentStepEl = btn.closest(".wizard-step");
      const currentNum = Number(currentStepEl.dataset.step);

      if (currentNum === 1) {
        if (!nombreInput.value.trim()) {
          errorStep1.classList.remove("hidden");
          nombreInput.classList.add("shake");
          setTimeout(() => nombreInput.classList.remove("shake"), 400);
          return;
        }
        errorStep1.classList.add("hidden");
        goToStep(2);
      } else if (currentNum === 2) {
        if (!asistenciaInput.value) {
          errorStep2.classList.remove("hidden");
          return;
        }
        errorStep2.classList.add("hidden");
        if (asistenciaInput.value === "No podré asistir") {
          step4PrevBtn.dataset.prev = "2";
          goToStep(4);
        } else {
          step4PrevBtn.dataset.prev = "3";
          goToStep(3);
        }
      } else if (btn.dataset.next) {
        goToStep(btn.dataset.next);
      }
    });
  });

  document.querySelectorAll(".prev-step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.prev) {
        goToStep(btn.dataset.prev);
      }
    });
  });

  const choiceCards = document.querySelectorAll(".choice-card");
  choiceCards.forEach((card) => {
    card.addEventListener("click", () => {
      if (checkRsvpDeadline()) return;
      choiceCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      asistenciaInput.value = card.dataset.value;
      errorStep2.classList.add("hidden");

      setTimeout(() => {
        step2NextBtn.click();
      }, 320);
    });
  });

  // --- F. ENVÍO DE DATOS A GOOGLE SHEETS ---
  const rsvpForm = document.getElementById("rsvp-form");
  const submitBtn = document.getElementById("submit-btn");
  const btnText = document.getElementById("btn-text");
  const feedback = document.getElementById("form-feedback");

  rsvpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (checkRsvpDeadline()) {
      return;
    }

    submitBtn.disabled = true;
    btnText.textContent = "Guardando...";
    feedback.classList.add("hidden");

    const nombreVal = nombreInput.value.trim();
    const asistenciaVal = asistenciaInput.value;
    const cancionVal = asistenciaVal === "Sí asistiré" ? cancionInput.value.trim() : "";
    const mensajeVal = mensajeInput.value.trim();

    const formData = new URLSearchParams();
    formData.append("nombre", nombreVal);
    formData.append("asistencia", asistenciaVal);
    formData.append("cancion", cancionVal);
    formData.append("mensaje", mensajeVal);

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: formData
      });

      const vaAAsistir = asistenciaVal === "Sí asistiré";

      if (vaAAsistir) {
        confetti({
          particleCount: 120,
          spread: 88,
          origin: { y: 0.7 },
          colors: ["#dc2626", "#ef4444", "#d4af37", "#fde68a", "#ffffff"]
        });
        document.getElementById("done-title").textContent = "¡Pase Real Confirmado!";
        document.getElementById("done-desc").textContent =
          "Tu lugar está asegurado. Nos vemos el 21 de diciembre a las 8:00 PM en Casa Aresa.";
      } else {
        document.getElementById("done-title").textContent = "Respuesta Registrada";
        document.getElementById("done-desc").textContent =
          "Gracias por avisarnos y por tus buenos deseos para Hadassha.";
      }

      document.getElementById("ticket-summary").innerHTML = `
        <strong>Invitado:</strong> ${escapeHtml(nombreVal)}<br>
        <strong>Estatus:</strong> ${escapeHtml(asistenciaVal)}<br>
        ${cancionVal ? `<strong>Canción pedida:</strong> ${escapeHtml(cancionVal)}<br>` : ""}
        <strong>Pase:</strong> Individual (1 persona)
      `;

      goToStep("done");
      lucide.createIcons();
    } catch (error) {
      console.error(error);
      feedback.textContent = "Hubo un problema al conectar con el registro. Intenta de nuevo.";
      feedback.className = "feedback-msg error";
    } finally {
      if (!checkRsvpDeadline()) {
        submitBtn.disabled = false;
        btnText.textContent = "Enviar Confirmación";
      }
    }
  });

  document.getElementById("reset-wizard-btn").addEventListener("click", () => {
    rsvpForm.reset();
    asistenciaInput.value = "";
    liveGuestName.textContent = "Tu Nombre Aquí";
    choiceCards.forEach((c) => c.classList.remove("selected"));
    goToStep(1);
    checkRsvpDeadline();
  });

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[m]));
  }
});
