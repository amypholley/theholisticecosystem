"use strict";

const wheel = document.querySelector(".wellness-wheel");
const tooltip = document.querySelector(".wheel-tooltip");
const tooltipTitle = tooltip.querySelector("h2");
const tooltipPreview = tooltip.querySelector("p");
const tooltipAction = tooltip.querySelector("span");
const hotspots = document.querySelectorAll(".wheel-hotspot");
const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
let hideTimer;
let activeHotspot;
let tappedHotspot;

const positionTooltip = (hotspot) => {
  const wheelRect = wheel.getBoundingClientRect();
  const hotspotRect = hotspot.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  const hotspotCenterX = hotspotRect.left + hotspotRect.width / 2 - wheelRect.left;
  const hotspotCenterY = hotspotRect.top + hotspotRect.height / 2 - wheelRect.top;
  const placeRight = hotspotCenterX < wheelRect.width * 0.55;
  const gap = 8;
  const desiredX = placeRight
    ? hotspotCenterX + hotspotRect.width / 2 + gap
    : hotspotCenterX - tooltipRect.width - hotspotRect.width / 2 - gap;
  const desiredY = hotspotCenterY - tooltipRect.height / 2;
  const padding = 8;
  const x = Math.min(Math.max(desiredX, padding), wheelRect.width - tooltipRect.width - padding);
  const y = Math.min(Math.max(desiredY, padding), wheelRect.height - tooltipRect.height - padding);

  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${y}px`;
};

const clearHideTimer = () => {
  if (hideTimer) {
    window.clearTimeout(hideTimer);
    hideTimer = undefined;
  }
};

const showTooltip = (hotspot) => {
  clearHideTimer();
  activeHotspot = hotspot;
  tooltipTitle.textContent = hotspot.dataset.title;
  tooltipPreview.textContent = hotspot.dataset.preview;
  tooltipAction.textContent = hotspot.dataset.action;
  tooltip.classList.add("visible");
  wheel.classList.add("has-active");
  hotspots.forEach((item) => item.classList.toggle("active", item === hotspot));
  requestAnimationFrame(() => positionTooltip(hotspot));
};

const hideTooltip = () => {
  clearHideTimer();
  activeHotspot = undefined;
  tappedHotspot = undefined;
  tooltip.classList.remove("visible");
  wheel.classList.remove("has-active");
  hotspots.forEach((item) => item.classList.remove("active"));
};

const scheduleHideTooltip = () => {
  clearHideTimer();
  hideTimer = window.setTimeout(() => {
    const tooltipHovered = tooltip.matches(":hover");
    const hotspotHovered = activeHotspot && activeHotspot.matches(":hover");
    const hotspotFocused = activeHotspot && activeHotspot.matches(":focus-visible");

    if (!tooltipHovered && !hotspotHovered && !hotspotFocused) {
      hideTooltip();
    }
  }, 100);
};

hotspots.forEach((hotspot) => {
  hotspot.addEventListener("mouseenter", () => {
    if (hoverQuery.matches) showTooltip(hotspot);
  });
  hotspot.addEventListener("mouseleave", scheduleHideTooltip);
  hotspot.addEventListener("focus", () => showTooltip(hotspot));
  hotspot.addEventListener("blur", scheduleHideTooltip);
  hotspot.addEventListener("click", (event) => {
    if (event.detail > 0 && !hoverQuery.matches && tappedHotspot !== hotspot) {
      event.preventDefault();
      tappedHotspot = hotspot;
      showTooltip(hotspot);
    }
  });
});

tooltip.addEventListener("mouseenter", clearHideTimer);
tooltip.addEventListener("mouseleave", scheduleHideTooltip);

document.addEventListener("click", (event) => {
  if (!hoverQuery.matches && !wheel.contains(event.target)) {
    hideTooltip();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideTooltip();
});

window.addEventListener("resize", () => {
  const active = document.querySelector(".wheel-hotspot.active");
  if (active) positionTooltip(active);
});
