import { animate } from "motion/mini";
import { blocksShortcut, publish } from "./ui/presentation";

export function initializeControlPanel() {
  // Keep panel access independent of model loading and the rendering loop.
  const panel = document.getElementById("hud");
  const trigger = document.getElementById("sidebar-toggle");
  const CLOSE_DELAY_MS = 280;
  let closeTimer;
  let slideAnimation;
  let expanded = false;
  let pinned = false;
  let opener = trigger;
  let pointerInside = false;
  let keyboardMode = false;
  let selecting = false;
  let pickingFile = false;
  const pressedPointers = new Set();

  function cancelClose() {
    clearTimeout(closeTimer);
  }

  function syncPanel() {
    const recording = document.getElementById("recording-tab").getAttribute("data-state") === "active";
    publish({ panel: expanded ? (recording ? "recording" : "controls") : undefined });
  }
  new MutationObserver(syncPanel).observe(document.getElementById("recording-tab"), {
    attributes: true, attributeFilter: ["data-state"],
  });

  function setExpanded(value) {
    cancelClose();
    if (expanded === value) return;
    expanded = value;
    if (!value && panel.contains(document.activeElement)) {
      opener.focus({ preventScroll: true });
    }
    if (!value) {
      pinned = false;
      panel.removeAttribute("data-pinned");
      opener = trigger;
    }
    syncPanel();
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
    trigger.setAttribute("aria-label", `${value ? "收起" : "展开"} SymbioSim 控制面板`);
  }

  function scheduleClose() {
    cancelClose();
    if (!expanded || pinned) return;
    closeTimer = setTimeout(() => {
      if (document.querySelector("[data-panel-overlay]")) return;
      // WebGL startup can stall painting while the pointer crosses from the
      // edge. Give the drawer a chance to slide under it before auto-hiding.
      if (slideAnimation?.state === "running") return scheduleClose();
      const focused = keyboardMode && panel.contains(document.activeElement);
      if (!pinned && !pointerInside && !focused && !selecting && !pickingFile && !pressedPointers.size) {
        setExpanded(false);
      }
    }, CLOSE_DELAY_MS);
  }

  for (const element of [panel, trigger]) {
    element.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      pointerInside = true;
      cancelClose();
    });
    element.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      pointerInside = false;
      scheduleClose();
    });
  }

  // Layout changes at the end of the opening can generate pointerenter
  // without user input. Only an actual hover movement should open a tool.
  trigger.addEventListener("pointermove", event => {
    if (event.pointerType === "mouse" && !event.buttons) setExpanded(true);
  });
  document.getElementById("panel-close").addEventListener("click", () => setExpanded(false));
  trigger.addEventListener("click", (event) => {
    // Mouse hover has already opened it; touch and keyboard can toggle it.
    if (event.pointerType === "mouse") setExpanded(true);
    else setExpanded(!expanded);
  });

  // Choosing a tool from the bottom bar must keep the panel open while the
  // pointer travels across the camera area. Hover at the edge still auto-hides.
  document.querySelector(".workspace").addEventListener("click", event => {
    const button = event.target.closest("button[data-tab], button[data-open-controls]");
    if (!button) return;
    const tab = button.dataset.tab || "controls";
    if (pinned && button.getAttribute("aria-pressed") === "true") return setExpanded(false);
    pinned = true;
    panel.setAttribute("data-pinned", "");
    opener = button;
    setExpanded(true);
    const target = document.getElementById(tab + "-tab");
    target.focus({ preventScroll: true });
    if (button.hasAttribute("data-open-controls")) panel.querySelector(".tab-content").scrollTop = 0;
    target.click(); // Preserve the control tab's S53 list refresh handler.
  });

  document.addEventListener("pointerdown", (event) => {
    if (document.querySelector("[data-panel-overlay]")) return;
    keyboardMode = false;
    if (panel.contains(event.target)) {
      selecting = event.target.tagName === "SELECT";
      // Native select popups can consume pointerup outside the document.
      if (!selecting) pressedPointers.add(event.pointerId);
      cancelClose();
    } else if (!trigger.contains(event.target) && !event.target.closest(".mode-nav, [data-open-controls]")) {
      selecting = false;
      pointerInside = false;
      if (!pinned || event.target.closest("#scene")) setExpanded(false);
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
    // Radix may have already unmounted the dialog during capture.
    if (blocksShortcut(event)) return;
    if (event.key === "Escape" && expanded && !pickingFile &&
        !document.querySelector(".workspace-deck [aria-expanded=true]")) {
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
