import { animate } from "motion/mini";

export function initializeControlPanel() {
  // Keep panel access independent of model loading and the rendering loop.
  const panel = document.getElementById("hud");
  const trigger = document.getElementById("sidebar-toggle");
  const CLOSE_DELAY_MS = 280;
  let closeTimer;
  let slideAnimation;
  let expanded = false;
  let pointerInside = false;
  let keyboardMode = false;
  let selecting = false;
  let pickingFile = false;
  const pressedPointers = new Set();

  function cancelClose() {
    clearTimeout(closeTimer);
  }

  function setExpanded(value) {
    cancelClose();
    if (expanded === value) return;
    expanded = value;
    if (!value && panel.contains(document.activeElement)) {
      trigger.focus({ preventScroll: true });
    }
    slideAnimation?.stop();
    const offset = panel.getBoundingClientRect().width + parseFloat(getComputedStyle(panel).left);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slideAnimation = animate(panel, { transform: `translateX(${value ? 0 : -offset}px)` }, {
      duration: reduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1],
    });
    panel.inert = !value;
    panel.classList.toggle("is-collapsed", !value);
    panel.setAttribute("aria-hidden", String(!value));
    trigger.classList.toggle("is-collapsed", !value);
    trigger.setAttribute("aria-expanded", String(value));
    trigger.setAttribute("aria-label", `${value ? "收起" : "展开"}EmbodiedAR控制面板`);
  }

  function scheduleClose() {
    cancelClose();
    if (!expanded) return;
    closeTimer = setTimeout(() => {
      if (document.querySelector("[data-panel-overlay]")) return;
      const focused = keyboardMode && panel.contains(document.activeElement);
      if (!pointerInside && !focused && !selecting && !pickingFile && !pressedPointers.size) {
        setExpanded(false);
      }
    }, CLOSE_DELAY_MS);
  }

  for (const element of [panel, trigger]) {
    element.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      pointerInside = true;
      cancelClose();
      // Do not open the panel when a scene drag crosses the left edge.
      if (!event.buttons) setExpanded(true);
    });
    element.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      pointerInside = false;
      scheduleClose();
    });
  }

  trigger.addEventListener("click", (event) => {
    // Mouse hover has already opened it; touch and keyboard can toggle it.
    if (event.pointerType === "mouse") setExpanded(true);
    else setExpanded(!expanded);
  });

  document.addEventListener("pointerdown", (event) => {
    if (document.querySelector("[data-panel-overlay]")) return;
    keyboardMode = false;
    if (panel.contains(event.target)) {
      selecting = event.target.tagName === "SELECT";
      // Native select popups can consume pointerup outside the document.
      if (!selecting) pressedPointers.add(event.pointerId);
      cancelClose();
    } else if (!trigger.contains(event.target)) {
      selecting = false;
      pointerInside = false;
      setExpanded(false);
    }
  }, true);

  document.addEventListener("pointermove", (event) => {
    if (!selecting || event.pointerType !== "mouse" || event.buttons) return;
    // Choosing the same option does not emit change. Resume auto-hide once
    // pointer events return from the native popup to the surrounding page.
    if (event.target.tagName !== "SELECT") {
      selecting = false;
      pointerInside = panel.contains(event.target) || trigger.contains(event.target);
      scheduleClose();
    }
  });

  function releasePointer(event) {
    if (!pressedPointers.delete(event.pointerId)) return;
    // Captured sliders may suppress pointerleave while dragging outside.
    const target = document.elementFromPoint(event.clientX, event.clientY);
    pointerInside = panel.contains(target) || trigger.contains(target);
    if (event.pointerType === "mouse") scheduleClose();
  }
  window.addEventListener("pointerup", releasePointer);
  window.addEventListener("pointercancel", releasePointer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab") keyboardMode = true;
    if (event.key === "Escape" && expanded && !pickingFile && !document.querySelector("[data-panel-overlay]")) {
      if (selecting) {
        selecting = false;
        scheduleClose();
      } else {
        setExpanded(false);
      }
    }
  });
  panel.addEventListener("focusin", () => setExpanded(true));
  panel.addEventListener("focusout", () => {
    selecting = false;
    scheduleClose();
  });
  panel.addEventListener("change", (event) => {
    if (event.target.tagName === "SELECT") {
      selecting = false;
      scheduleClose();
    }
  });

  // Native file pickers can move the pointer outside the page for a long time.
  for (const input of panel.querySelectorAll('input[type="file"]')) {
    input.addEventListener("click", () => { pickingFile = true; cancelClose(); });
    for (const name of ["change", "cancel"]) {
      input.addEventListener(name, () => { pickingFile = false; scheduleClose(); });
    }
  }
  window.addEventListener("focus", () => {
    if (pickingFile) {
      pickingFile = false;
      scheduleClose();
    }
  });

  window.addEventListener("resize", () => {
    if (!expanded) {
      slideAnimation?.stop();
      const offset = panel.getBoundingClientRect().width + parseFloat(getComputedStyle(panel).left);
      panel.style.transform = `translateX(${-offset}px)`;
    }
  });
  window.addEventListener("embodiedar:dialog-close", scheduleClose);
  setExpanded(false);
}
