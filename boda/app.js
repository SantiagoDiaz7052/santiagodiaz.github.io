(function () {
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const parrafos = (arr) => (arr || []).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("");

  function bloqueFoto(f, clase) {
    return `<figure class="foto ${clase || ""}">
      <img src="img/${f.id}.jpg" alt="${esc(f.pie || "Fotografía familiar")}" loading="lazy" decoding="async">
      ${f.pie ? `<figcaption>${esc(f.pie)}</figcaption>` : ""}
    </figure>`;
  }

  const capitulos = CONTENIDO.capitulos || [];

  const html = capitulos.map((c, i) => `
    <section class="capitulo" id="capitulo-${c.n}" data-cap="${c.n}">
      <svg class="adorno capitulo__rama" aria-hidden="true"><use href="#esquina"/></svg>
      <header class="capitulo__cab reveal">
        <p class="kicker"><span class="num">${String(c.n).padStart(2, "0")}</span>${c.fecha ? ` · ${esc(c.fecha)}` : ""}</p>
        <h2 class="capitulo__titulo">${esc(c.titulo)}</h2>
        ${c.pregunta ? `<p class="capitulo__pregunta">${esc(c.pregunta)}</p>` : ""}
        <div class="divisor" aria-hidden="true">
          <span class="divisor__linea"></span>
          <svg><use href="#flor"/></svg>
          <span class="divisor__linea"></span>
        </div>
      </header>

      <div class="voces reveal">
        <div class="voces__control" role="tablist" aria-label="Elegir perspectiva">
          <button class="tab is-activa" role="tab" data-voz="mama" aria-selected="true">Mamá</button>
          <button class="tab" role="tab" data-voz="papa" aria-selected="false">Papá</button>
        </div>

        <article class="voz voz--mama is-visible" data-voz-panel="mama">
          <p class="voz__etiqueta"><span class="punto"></span>Mamá</p>
          <div class="voz__texto">${parrafos(c.mama)}</div>
        </article>

        <span class="voces__eje" aria-hidden="true"></span>

        <article class="voz voz--papa" data-voz-panel="papa">
          <p class="voz__etiqueta"><span class="punto"></span>Papá</p>
          <div class="voz__texto">${parrafos(c.papa)}</div>
        </article>
      </div>

      <div class="tira reveal" aria-label="Fotografías del capítulo">
        ${c.fotos.map((f) => bloqueFoto(f, "tira__frame")).join("")}
      </div>
    </section>
  `).join("");

  document.getElementById("capitulos").innerHTML = html;

  // Capítulo del hijo
  const hijo = CONTENIDO.hijo || {};
  const carta = document.getElementById("carta-hijo");
  if (carta && hijo.parrafos) {
    carta.innerHTML = hijo.parrafos.filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("");
    if (hijo.fotos && hijo.fotos.length) {
      const tira = document.createElement("div");
      tira.className = "tira tira--hijo";
      tira.innerHTML = hijo.fotos.map((f) => bloqueFoto(f, "tira__frame")).join("");
      carta.insertAdjacentElement("afterend", tira);
    }
  }

  // Selector de voz (solo móvil/tablet, donde no caben las dos columnas)
  document.querySelectorAll(".capitulo").forEach((cap) => {
    const tabs = cap.querySelectorAll(".tab");
    const panelMama = cap.querySelector('[data-voz-panel="mama"]');
    const panelPapa = cap.querySelector('[data-voz-panel="papa"]');
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => {
          const activa = t === tab;
          t.classList.toggle("is-activa", activa);
          t.setAttribute("aria-selected", activa);
        });
        const mama = tab.dataset.voz === "mama";
        panelMama.classList.toggle("is-visible", mama);
        panelPapa.classList.toggle("is-visible", !mama);
      });
    });
  });

  // Aparición al scroll
  const objetivos = document.querySelectorAll(".reveal");
  if (reducido || !("IntersectionObserver" in window)) {
    objetivos.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );
    objetivos.forEach((el) => io.observe(el));
  }

  // Lightbox con <dialog>
  const dlg = document.getElementById("lightbox");
  const dlgImg = dlg.querySelector("img");
  const dlgPie = dlg.querySelector(".lightbox__pie");
  document.querySelectorAll(".foto img").forEach((img) => {
    img.addEventListener("click", () => {
      dlgImg.src = img.src;
      dlgImg.alt = img.alt;
      dlgPie.textContent = img.closest("figure").querySelector("figcaption")?.textContent || "";
      if (typeof dlg.showModal === "function") dlg.showModal();
    });
  });
  dlg.querySelector(".lightbox__cerrar").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // Portada: año en el pie si existe
})();
