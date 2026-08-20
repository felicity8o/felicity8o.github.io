/* Custom Cartoon Eye Cursor — behavior module */
(function () {
  "use strict";

  // Skip on touch-only devices
  if (
    window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
    !window.matchMedia("(hover: hover)").matches
  ) {
    return;
  }

  const body = document.body;
  body.classList.add("custom-cursor-active");

  // Build cursor DOM
  const cursor = document.createElement("div");
  cursor.id = "custom-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.innerHTML =
    '<div class="eye-pair">' +
    '<div class="eye"><div class="pupil"></div></div>' +
    '<div class="eye"><div class="pupil"></div></div>' +
    "</div>";
  body.appendChild(cursor);

  const eyes = cursor.querySelectorAll(".eye");
  const pupils = cursor.querySelectorAll(".pupil");

  // Mouse / pupil state
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let lastMouseX = mouseX;
  let lastMouseY = mouseY;
  let velX = 0;
  let velY = 0;

  let targetOffsetX = 0;
  let targetOffsetY = 0;
  let offsetX = 0;
  let offsetY = 0;

  const lerpFactor = 0.14; // pupil lag ~120-150ms
  const maxOffset = 5; // px, ~40-50% of eye radius
  const velocityInfluence = 0.12;
  const positionInfluence = 0.85;

  function updateCursorPosition() {
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
  }

  function updatePupilTarget() {
    // Position-based direction relative to viewport center
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const nx = cx ? (mouseX - cx) / cx : 0;
    const ny = cy ? (mouseY - cy) / cy : 0;

    // Velocity boost
    velX = (mouseX - lastMouseX) * 0.5 + velX * 0.5;
    velY = (mouseY - lastMouseY) * 0.5 + velY * 0.5;
    lastMouseX = mouseX;
    lastMouseY = mouseY;

    targetOffsetX =
      nx * maxOffset * positionInfluence + velX * velocityInfluence;
    targetOffsetY =
      ny * maxOffset * positionInfluence + velY * velocityInfluence;

    // Clamp inside eye
    const len = Math.hypot(targetOffsetX, targetOffsetY);
    if (len > maxOffset) {
      const scale = maxOffset / len;
      targetOffsetX *= scale;
      targetOffsetY *= scale;
    }
  }

  let rafId;
  function animate() {
    updatePupilTarget();

    // Lerp offset for inertia
    offsetX += (targetOffsetX - offsetX) * lerpFactor;
    offsetY += (targetOffsetY - offsetY) * lerpFactor;

    const transform = `translate(calc(-50% + ${offsetX.toFixed(
      2
    )}px), calc(-50% + ${offsetY.toFixed(2)}px)) rotate(8deg)`;
    pupils.forEach((pupil) => {
      pupil.style.transform = transform;
    });

    rafId = requestAnimationFrame(animate);
  }

  document.addEventListener(
    "mousemove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      updateCursorPosition();
    },
    { passive: true }
  );

  // Initial placement
  updateCursorPosition();
  animate();

  // Blink loop
  function blink() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scheduleBlink();
      return;
    }
    eyes.forEach((eye) => {
      eye.classList.remove("blinking");
      void eye.offsetWidth; // reflow to restart animation
      eye.classList.add("blinking");
    });
    scheduleBlink();
  }

  function scheduleBlink() {
    const delay = 3000 + Math.random() * 2000; // 3–5 s with ±1 s jitter
    setTimeout(blink, delay);
  }
  scheduleBlink();

  // Click feedback
  document.addEventListener("mousedown", () => {
    cursor.classList.add("click-state");
  });

  document.addEventListener("mouseup", () => {
    cursor.classList.remove("click-state");
  });

  // Hover detection
  const hoverSelector =
    'a, button, [role="button"], input, textarea, select, label[for], [data-cursor-hover]';

  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(hoverSelector)) {
      cursor.classList.add("hover-state");
    }
  });

  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(hoverSelector)) {
      cursor.classList.remove("hover-state");
    }
  });

  // Cursor mode switching based on element under cursor
  function updateMode() {
    cursor.classList.remove("text-mode", "loading-mode", "not-allowed-mode");

    // Avoid elementFromPoint while mouse is outside window
    if (mouseX < 0 || mouseY < 0) return;

    const el = document.elementFromPoint(mouseX, mouseY);
    if (!el) return;

    const style = window.getComputedStyle(el);
    const tag = el.tagName.toLowerCase();

    // not-allowed
    if (
      style.cursor === "not-allowed" ||
      el.disabled ||
      el.getAttribute("aria-disabled") === "true"
    ) {
      cursor.classList.add("not-allowed-mode");
      return;
    }

    // text / input
    if (
      tag === "input" ||
      tag === "textarea" ||
      el.isContentEditable ||
      style.cursor === "text" ||
      style.cursor === "vertical-text"
    ) {
      cursor.classList.add("text-mode");
      return;
    }

    // loading
    if (
      el.closest(
        '.loading, [data-loading="true"], [aria-busy="true"], .cursor-loading'
      )
    ) {
      cursor.classList.add("loading-mode");
    }
  }

  const modeInterval = setInterval(updateMode, 120);

  // Pause when tab hidden
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      clearInterval(modeInterval);
    } else {
      animate();
      setInterval(updateMode, 120);
    }
  });

  // Hide when mouse leaves window
  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
  });
  document.addEventListener("mouseenter", () => {
    cursor.style.opacity = "1";
  });

  // Recenter on resize to avoid lost cursor
  window.addEventListener("resize", () => {
    mouseX = Math.min(mouseX, window.innerWidth);
    mouseY = Math.min(mouseY, window.innerHeight);
  });
})();
