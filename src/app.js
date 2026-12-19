(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const expanded = (button) => button.getAttribute("aria-expanded") === "true";
  const setOpen = (button, state) =>
    button.setAttribute("aria-expanded", state);
  const menu = $("#menu"),
    drop = $(".drop button");
  function dropdown(open) {
    setOpen(drop, open);
    $("#options").hidden = !open;
  }
  function mobile(open) {
    setOpen(menu, open);
    $("#nav").classList.toggle("open", open);
  }
  menu.onclick = () => {
    mobile(!expanded(menu));
    if (expanded(menu)) drop.focus();
  };
  drop.onclick = () => dropdown(!expanded(drop));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".drop") || e.target.closest("a")) dropdown(false);
    if (!e.target.closest(".bar") || e.target.closest("a")) mobile(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (expanded(drop)) {
        dropdown(false);
        drop.focus();
      } else if (expanded(menu)) {
        mobile(false);
        menu.focus();
      }
    }
  });
  $(".bar").addEventListener("focusout", (e) => {
    if (!$(".bar").contains(e.relatedTarget) && e.relatedTarget) {
      dropdown(false);
      mobile(false);
    }
  });

  const slides = $$(".slide"),
    captions = $$(".caption a"),
    stage = $(".showcase");
  let active = 0;
  function move(delta) {
    active = (active + delta + slides.length) % slides.length;
    slides.forEach((s, i) => (s.hidden = captions[i].hidden = i !== active));
  }
  $$(".caption button").forEach(
    (b) => (b.onclick = () => move(Number(b.dataset.move))),
  );
  let start;
  stage.addEventListener("touchstart", (e) => (start = e.touches[0]), {
    passive: true,
  });
  stage.addEventListener("touchend", (e) => {
    if (!start) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    if (
      Math.abs(dx) >
      Math.max(45, Math.abs(start.clientY - e.changedTouches[0].clientY))
    )
      move(Math.sign(dx));
    start = null;
  });
  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty(
      "--x",
      ((e.clientX - rect.x) / rect.width - 0.5) * -10 + "px",
    );
    stage.style.setProperty(
      "--y",
      ((e.clientY - rect.y) / rect.height - 0.5) * -10 + "px",
    );
  });

  const rows = $$(".product");
  function show(row) {
    $(".overview").hidden = !!row;
    for (const item of rows) {
      const open = item === row;
      item.classList.toggle("active", open);
      setOpen($("button", item), open);
      $(":scope > div", item).hidden = !open;
    }
  }
  function selectHash(hash) {
    const row = rows.find((item) => "#" + item.id === hash);
    if (row) show(row);
    return row;
  }
  selectHash(location.hash);
  function focusProduct(row) {
    $("button", row).focus({ preventScroll: true });
    const target =
      innerWidth > 760 && $(".catalog").offsetHeight < innerHeight * 1.1
        ? $(".catalog")
        : row;
    target.scrollIntoView();
  }
  window.addEventListener("hashchange", () => {
    const row = selectHash(location.hash);
    if (row) focusProduct(row);
  });
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (event) => {
      const product = selectHash(a.hash);
      if (product) {
        event.preventDefault();
        if (location.hash !== a.hash) history.pushState(null, "", a.hash);
        focusProduct(product);
      }
      if (a.dataset.select) {
        $("#pick-" + a.dataset.select).checked = true;
        validateSelection();
        status.textContent = "";
      }
    }),
  );
  rows.forEach(
    (row) =>
      ($("button", row).onclick = () => {
        const wasOpen = row.classList.contains("active");
        show(wasOpen ? null : row);
        history.replaceState(null, "", wasOpen ? "#soluciones" : "#" + row.id);
        if (!wasOpen) focusProduct(row);
      }),
  );
  const modal = $("dialog");
  $$("[data-sheet]").forEach(
    (button) =>
      (button.onclick = () => {
        const url = "fichas/" + button.dataset.sheet + ".webp";
        $("img", modal).src = url;
        $("img", modal).alt =
          button.getAttribute("aria-label").slice(4) +
          ". Ejemplo visual. QR no funcional.";
        $("a", modal).href = url;
        modal.showModal();
      }),
  );
  $("button", modal).onclick = () => modal.close();
  modal.onclick = (e) => {
    if (e.target === modal) modal.close();
  };
  const rail = $(".rail");
  $$(".gallerybar button").forEach(
    (button) =>
      (button.onclick = () => {
        const dx = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
        const end = rail.scrollWidth - rail.clientWidth;
        const next = rail.scrollLeft + Number(button.dataset.move) * dx;
        rail.scrollTo({
          left:
            next > end && rail.scrollLeft >= end - 2
              ? 0
              : next < 0 && rail.scrollLeft <= 2
                ? end
                : next,
        });
      }),
  );

  const form = $("form"),
    submit = $("[type=submit]"),
    status = $("[role=status]");
  function validateSelection() {
    $("[name=servicios]").setCustomValidity(
      $("[name=servicios]:checked") ? "" : "Elige al menos una solución.",
    );
  }
  validateSelection();
  form.oninput = () => {
    validateSelection();
    status.textContent = "";
    for (const field of $$(".fields input")) {
      const valid =
        field.type === "tel"
          ? field.value.replace(/\D/g, "").length >= 8
          : field.value.trim();
      field.setCustomValidity(
        valid
          ? ""
          : field.type === "tel"
            ? "Ingresa al menos ocho dígitos."
            : "Completa este campo.",
      );
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const payload = {
      ...Object.fromEntries(data),
      servicios: data.getAll("servicios"),
    };
    if (!form.dataset.endpoint) {
      const text = Object.entries(payload)
        .map(([k, v]) => k + ": " + (Array.isArray(v) ? v.join(", ") : v))
        .join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob(["Solicitud de cotización · PuntoVisible\n\n" + text], {
          type: "text/plain;charset=utf-8",
        }),
      );
      link.download = "solicitud-puntovisible.txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      status.textContent =
        "Solicitud preparada para descargar. No se envió ningún dato.";
      return;
    }
    submit.disabled = true;
    status.textContent = "Enviando…";
    try {
      const response = await fetch(form.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
        redirect: "error",
      });
      if (!response.ok) throw Error();
      status.textContent = "Solicitud enviada.";
    } catch {
      status.textContent =
        "No pudimos confirmar el envío. Conservamos los datos en el formulario.";
    } finally {
      submit.disabled = false;
    }
  };
  submit.disabled = false;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add("seen");
        observer.unobserve(entry.target);
      }
  });
  $$(".reveal").forEach((el) => observer.observe(el));
})();
