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
    if (!open) dropdown(false);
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
  stage.addEventListener("touchcancel", () => {
    start = null;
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
  if (!selectHash(location.hash) && matchMedia("(max-width:760px)").matches)
    show(null);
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
        picker.open = false;
        updateSelection();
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
  const galleryControls = $(".gallery-controls");
  const track = $(".track");
  function syncGallery() {
    const end = rail.scrollWidth - rail.clientWidth;
    galleryControls.hidden = track.hidden = end <= 1;
    const progress =
      end > 0 ? Math.min(1, Math.max(0, rail.scrollLeft / end)) : 0;
    track.style.setProperty("--progress", progress * 100 + "%");
  }
  function scrollGallery(direction) {
    if (rail.children.length < 2) return;
    const end = rail.scrollWidth - rail.clientWidth;
    // Use real snap positions so the shorter final scroll is reversible.
    const positions = [
      ...new Set(
        [...rail.children].map((card) =>
          Math.min(card.offsetLeft - rail.firstElementChild.offsetLeft, end),
        ),
      ),
    ];
    const current = rail.scrollLeft;
    const target =
      direction > 0
        ? (positions.find((x) => x > current + 2) ?? 0)
        : (positions.reverse().find((x) => x < current - 2) ?? end);
    rail.scrollTo({ left: target });
  }
  $$(".gallery-controls button").forEach((button) => {
    button.onclick = () => scrollGallery(Number(button.dataset.move));
  });
  rail.addEventListener("keydown", (event) => {
    if (
      event.target !== rail ||
      !["ArrowLeft", "ArrowRight"].includes(event.key)
    )
      return;
    event.preventDefault();
    scrollGallery(event.key === "ArrowRight" ? 1 : -1);
  });
  rail.addEventListener("scroll", syncGallery, { passive: true });
  new ResizeObserver(syncGallery).observe(rail);
  syncGallery();

  const form = $("form"),
    picker = $(".picker"),
    summary = $("summary", picker),
    selected = $(".selected"),
    name = $('[autocomplete="name"]'),
    contact = $("#contact"),
    submit = $("[type=submit]"),
    status = $("[role=status]"),
    selectionError = $(".selection-error");

  function updateSelection() {
    const checked = $$("[name=servicios]:checked");
    $(".count", picker).textContent =
      checked.length === 1
        ? "1 opción marcada"
        : checked.length + " opciones marcadas";
    selected.replaceChildren();
    for (const box of checked) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = box.value;
      remove.setAttribute("aria-label", "Quitar " + box.value);
      remove.onclick = () => {
        box.checked = false;
        updateSelection();
        summary.focus({ preventScroll: true });
      };
      selected.append(remove);
    }
    selectionError.textContent = status.textContent = "";
    const chat = $(".whatsapp");
    if (chat) {
      // Only include chosen services, never contact data, in a WhatsApp link.
      const url = new URL(chat.href);
      const message = checked.length
        ? "Hola, me interesa cotizar: " +
          checked.map((box) => box.value).join(", ") +
          "."
        : "Hola, necesito orientación para mi negocio.";
      url.searchParams.set("text", message);
      chat.href = url;
    }
  }
  function closePicker() {
    picker.open = false;
    summary.focus();
  }
  $(".done").onclick = closePicker;
  picker.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && picker.open) closePicker();
  });
  picker.addEventListener("change", updateSelection);
  function pickFromDetail() {
    const match = /^#cotizar-([a-z]+)$/.exec(location.hash);
    const input = match && document.getElementById("pick-" + match[1]);
    if (!input) return;
    input.checked = true;
    updateSelection();
    history.replaceState(null, "", "#cotizar");
    document.getElementById("cotizar").scrollIntoView();
  }
  window.addEventListener("hashchange", pickFromDetail);
  window.addEventListener("pageshow", updateSelection);
  pickFromDetail();
  updateSelection();
  // Local and GitHub previews never transmit form data.
  if (form.dataset.endpoint && new URL(form.dataset.endpoint).origin !== location.origin) {
    form.dataset.endpoint = "";
    submit.textContent = "Descargar solicitud";
    $(".form-notice", form).textContent =
      "Vista de prueba. Solo se descargará un archivo en este dispositivo. Para enviar la solicitud, entra a puntovisible.cl.";
  }
  function validateFields() {
    name.setCustomValidity(name.value.trim() ? "" : "Escribe tu nombre.");
    const value = contact.value.trim();
    const email = /^[a-zA-Z0-9_%+'-]+(?:\.[a-zA-Z0-9_%+'-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/.test(value);
    const phone =
      /^\+?[0-9 ()-]+$/.test(value) &&
      /^\d{8,15}$/.test(value.replace(/\D/g, ""));
    contact.setCustomValidity(
      email || phone ? "" : "Ingresa un número de WhatsApp o un correo válido.",
    );
  }
  form.addEventListener("input", () => {
    status.textContent = "";
    validateFields();
  });
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (submit.disabled) return;
    if (!$("[name=servicios]:checked")) {
      selectionError.textContent =
        "Elige un servicio o marca «Necesito orientación».";
      summary.focus();
      return;
    }
    validateFields();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    data.set(contact.name, contact.value.trim());
    data.set(name.name, name.value.trim());
    const payload = {
      ...Object.fromEntries(data),
      servicios: data.getAll("servicios"),
    };
    if (!form.dataset.endpoint) {
      const text = Object.entries(payload)
        .filter(([, v]) => v)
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
    form.setAttribute("aria-busy", "true");
    status.textContent = "Enviando…";
    try {
      const response = await fetch(form.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
        redirect: "error",
      });
      if (response.status === 429) {
        status.textContent = "Hubo varios intentos. Espera un minuto o escríbenos a contacto@puntovisible.cl.";
        return;
      }
      if (!response.ok) throw Error();
      const confirmation = await response.json();
      if (confirmation.ok !== true || !/^PV-[A-F0-9]{8}$/.test(confirmation.code)) throw Error();
      form.reset();
      picker.open = false;
      updateSelection();
      status.textContent = "¡Gracias! Tu solicitud fue enviada. Código " + confirmation.code +
        ". Te responderemos por el medio de contacto que indicaste.";
    } catch {
      status.textContent =
        "No pudimos confirmar el envío. Tus datos siguen aquí. Intenta de nuevo o escríbenos a contacto@puntovisible.cl.";
    } finally {
      form.removeAttribute("aria-busy");
      submit.disabled = false;
    }
  };
  // Check services first, then use native validation for the contact fields.
  form.noValidate = true;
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
