// Page Omra épurée : une adresse (#train, #budget…) ouvre le bon passage ; l’étape lue est signalée dans le sommaire.
(function () {
  const tabs = [...document.querySelectorAll(".outils-page [role=tab]")];
  function outil(onglet, focus) {
    tabs.forEach(t => {
      const oui = t === onglet;
      t.setAttribute("aria-selected", oui);
      t.tabIndex = oui ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !oui;
    });
    if (focus) onglet.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => outil(t));
    t.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      outil(tabs[1 - i], true);
    });
  });
  function ouvrir(defiler) {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch {}
    const cible = id && document.getElementById(id);
    if (!cible) return;
    const onglet = tabs.find(t => t.getAttribute("aria-controls") === id);
    if (onglet) outil(onglet);
    for (let n = cible; n; n = n.parentElement) if (n.tagName === "DETAILS") n.open = true;
    if (defiler) (onglet ? onglet.closest("section") : cible).scrollIntoView();
  }
  ouvrir(Boolean(location.hash));
  addEventListener("hashchange", () => ouvrir(true));
  // Même adresse touchée deux fois : rouvrir aussi.
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href") === location.hash) setTimeout(() => ouvrir(true));
  });
  addEventListener("beforeprint", () => document.querySelectorAll("details.pli").forEach(d => { d.open = true; }));
  const liens = [...document.querySelectorAll(".fil-etapes ol a")];
  if ("IntersectionObserver" in window && liens.length) {
    const vue = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      liens.forEach(a => {
        const oui = a.hash === "#" + e.target.id;
        if (oui) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
        if (oui && a.parentElement.parentElement.scrollWidth > a.parentElement.parentElement.clientWidth) {
          const l = a.parentElement.parentElement, r = a.getBoundingClientRect(), c = l.getBoundingClientRect();
          l.scrollBy({left: r.left + r.width / 2 - c.left - c.width / 2});
        }
      });
    }), {rootMargin: "-25% 0px -65% 0px"});
    document.querySelectorAll(".etape").forEach(s => vue.observe(s));
  }
})();
