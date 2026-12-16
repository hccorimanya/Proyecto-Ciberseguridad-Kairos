let phishEvents = [];

function setPhishView(which) {
  document
    .getElementById("victim")
    .classList.toggle("hidden", which !== "victim");
  document
    .getElementById("observer")
    .classList.toggle("hidden", which !== "observer");
  renderEvents();
}

function addEvent(kind, details = "") {
  phishEvents.unshift({
    kind,
    details,
    time: new Date().toLocaleTimeString("es-PE"),
  });
  renderEvents();
}

function renderEvents() {
  const el = document.getElementById("events");
  el.replaceChildren();
  if (!phishEvents.length) {
    el.textContent = "Aún no hay eventos registrados.";
    return;
  }
  phishEvents.forEach((e) => {
    const box = document.createElement("div");
    box.className = "message";
    const p = document.createElement("p");
    p.textContent = e.time + " — " + e.kind;
    box.append(p);
    if (e.details) {
      const d = document.createElement("p");
      d.textContent = e.details;
      box.append(d);
    }
    el.append(box);
  });
}

function openPhish() {
  document.getElementById("phishEmail").classList.add("hidden");
  if (urlEnabled) {
    document.getElementById("phishBlocked").classList.remove("hidden");
    addEvent("Enlace bloqueado por la política de URL");
  } else {
    document.getElementById("phishForm").classList.remove("hidden");
    addEvent("Enlace fraudulento abierto (simulación)");
  }
}

function submitPhish() {
  const u = document.getElementById("phishUser").value.trim(),
    p = document.getElementById("phishPass").value;
  if (
    !/^[a-zA-Z0-9_.-]{3,40}$/.test(u) ||
    !["clave_demo", "prueba123", "taller2026"].includes(p)
  ) {
    showMessage(
      "phishFeedback",
      "Utiliza un usuario inventado y una de las tres claves de laboratorio permitidas.",
      false,
    );
    return;
  }
  document.getElementById("phishUser").value = "";
  document.getElementById("phishPass").value = "";
  document.getElementById("phishForm").classList.add("hidden");
  document.getElementById("phishDone").classList.remove("hidden");
  addEvent(
    "Credenciales ficticias expuestas",
    "Usuario: " + u + " · Clave de laboratorio: " + p,
  );
}

function resetPhish() {
  phishEvents = [];
  ["phishBlocked", "phishForm", "phishDone", "phishFeedback"].forEach(
    (id) => document.getElementById(id).classList.add("hidden"),
  );
  document.getElementById("phishEmail").classList.remove("hidden");
  document.getElementById("phishUser").value = "";
  document.getElementById("phishPass").value = "";
  setPhishView("victim");
}
