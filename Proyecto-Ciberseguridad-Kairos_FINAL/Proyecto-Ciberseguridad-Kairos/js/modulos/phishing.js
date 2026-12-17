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
    socLog("Correo", "Info", "La navegación segura bloqueó el enlace de kairos-ayuda.example", "bloqueo", { cuenta: "carlos_demo" });
  } else {
    document.getElementById("phishForm").classList.remove("hidden");
    addEvent("Enlace fraudulento abierto (simulación)");
    socLog("Correo", "Alta", "Carlos abrió el enlace del correo fraudulento", "url_phish_open", { cuenta: "carlos_demo" });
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
  socLog("Correo", "Crítica", "Carlos entregó credenciales ficticias (usuario " + u + ") al portal falso", "cred_exposed", { cuenta: "carlos_demo" });
}

function resetPhish() {
  phishEvents = [];
  ["phishBlocked", "phishForm", "phishDone", "phishFeedback"].forEach(
    (id) => document.getElementById(id).classList.add("hidden"),
  );
  document.getElementById("phishEmail").classList.remove("hidden");
  document.getElementById("phishUser").value = "";
  document.getElementById("phishPass").value = "";
  document.getElementById("osintPanel").classList.add("hidden");
  setPhishView("victim");
}

// Análisis OSINT del remitente: compara el dominio del correo con el dominio corporativo.
// Los resultados de SPF/DKIM/DMARC y la antigüedad del dominio son valores simulados.
function analizarRemitente() {
  const real = "kairos-sac.example";
  const visto = "kairos-ayuda.example";
  const nombreReal = real.split(".")[0];
  const nombreVisto = visto.split(".")[0];
  const d = levenshtein(nombreReal, nombreVisto);
  const sim = Math.round((1 - d / Math.max(nombreReal.length, nombreVisto.length)) * 100);
  const panel = document.getElementById("osintPanel");
  panel.replaceChildren(
    h("h4", null, "Análisis del remitente (OSINT simulado)"),
    h("div", { class: "table-wrap" }, h("table", { class: "tabla" }, h("tbody", null,
      [
        ["Dominio corporativo", real],
        ["Dominio del remitente", visto],
        ["Distancia de edición (Levenshtein)", d + " (similitud del nombre: " + sim + " %)"],
        ["SPF / DKIM / DMARC", "FALLA / FALLA / FALLA (simulado)"],
        ["Antigüedad del dominio", "Registrado hace 3 días (simulado)"],
        ["Conclusión", "Dominio parecido pero distinto del corporativo: probable suplantación."],
      ].map((r) => h("tr", null, h("th", null, r[0]), h("td", null, r[1]))),
    ))),
  );
  panel.classList.remove("hidden");
  socLog("Correo", "Info", "Análisis OSINT del remitente: dominio sospechoso, autenticación de correo fallida", "osint");
}
