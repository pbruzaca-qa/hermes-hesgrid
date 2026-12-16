(function () {
  "use strict";

  const triggers = document.querySelectorAll(".inspection-trigger");

  if (!triggers.length) {
    return;
  }

  function setPanelState(trigger, panel, expanded) {
    trigger.setAttribute("aria-expanded", String(expanded));
    panel.setAttribute("data-open", String(expanded));
    panel.setAttribute("aria-hidden", String(!expanded));

    if ("inert" in panel) {
      panel.inert = !expanded;
    }
  }

  triggers.forEach((trigger) => {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;

    if (!panel) {
      return;
    }

    setPanelState(trigger, panel, false);

    trigger.addEventListener("click", () => {
      const isCurrentlyOpen = trigger.getAttribute("aria-expanded") === "true";
      setPanelState(trigger, panel, !isCurrentlyOpen);
    });
  });
})();
