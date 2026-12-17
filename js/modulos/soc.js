// Centro de operaciones de seguridad (SOC) simulado.
// Reúne los eventos de todos los casos, aplica reglas de detección sencillas
// (no es inteligencia artificial: son reglas fijas) y genera alertas y tickets.
const SOC = { eventos: [], alertas: [], tickets: [], filtro: "Todas" };

const SEV_ORDEN = { Crítica: 0, Alta: 1, Media: 2, Info: 3 };

// Reglas que alertan con un solo evento
const REGLAS_DIRECTAS = {
  url_phish_open: {
    id: "R2",
    nombre: "Enlace de phishing abierto",
    sev: "Alta",
    mitre: "T1566.002",
    accion: "Aislar el mensaje, avisar al usuario y revisar si ingresó datos.",
  },
  cred_exposed: {
    id: "R3",
    nombre: "Credenciales entregadas a un sitio falso",
    sev: "Crítica",
    mitre: "T1566 / T1078",
    accion: "Restablecer clave, revocar sesiones y bloquear el dominio (ver Respuesta al incidente).",
  },
  login_ok_sin_mfa: {
    id: "R4",
    nombre: "Acceso con contraseña sin segundo factor",
    sev: "Media",
    mitre: "T1078",
    accion: "Exigir MFA en la cuenta y verificar el origen del acceso.",
  },
  login_ok_clave_debil: {
    id: "R8",
    nombre: "Acceso con una contraseña de la lista de claves comunes",
    sev: "Alta",
    mitre: "T1110.001",
    accion: "Forzar cambio de clave y aplicar la política de contraseñas.",
  },
  acceso_no_autorizado: {
    id: "R5",
    nombre: "Acceso a un recurso fuera del rol",
    sev: "Alta",
    mitre: "T1078 / T1213",
    accion: "Revisar permisos por rol y aplicar el principio de mínimo privilegio.",
  },
  sms_link: {
    id: "R6",
    nombre: "Enlace de smishing abierto en un celular",
    sev: "Media",
    mitre: "T1660",
    accion: "Contactar al repartidor, revisar el dispositivo y bloquear el dominio.",
  },
  sms_cred: {
    id: "R6b",
    nombre: "Credenciales entregadas desde un celular",
    sev: "Alta",
    mitre: "T1660 / T1078",
    accion: "Restablecer la clave del repartidor y revocar su sesión móvil.",
  },
  pago_cuenta_nueva: {
    id: "R7",
    nombre: "Pago a una cuenta bancaria nueva sin verificar",
    sev: "Crítica",
    mitre: "T1566 (fraude de factura)",
    accion: "Intentar la recuperación con el banco y activar el plan de respuesta.",
  },
};

function socLog(origen, sev, msg, tipo, extra) {
  const cuenta = (extra && extra.cuenta) || "";
  const ev = { t: Date.now(), hora: horaActual(), origen, sev, msg, tipo: tipo || "info", cuenta };
  SOC.eventos.unshift(ev);

  if (REGLAS_DIRECTAS[ev.tipo]) {
    socAlerta(REGLAS_DIRECTAS[ev.tipo], cuenta || origen);
  }
  if (ev.tipo === "login_fail" && cuenta) {
    const recientes = SOC.eventos.filter(
      (e) => e.tipo === "login_fail" && e.cuenta === cuenta && ev.t - e.t <= 120000,
    );
    if (recientes.length >= 3) {
      socAlerta(
        {
          id: "R1",
          nombre: "Posible fuerza bruta (3 o más fallos en 120 s)",
          sev: "Alta",
          mitre: "T1110",
          accion: "Activar bloqueo temporal de la cuenta y revisar el origen de los intentos.",
        },
        cuenta,
      );
    }
  }
  socActualizarInsignia();
  if (typeof paginaActual !== "undefined" && paginaActual === "soc") socRender();
}

function socAlerta(regla, objetivo) {
  if (SOC.alertas.some((a) => a.regla === regla.id && a.objetivo === objetivo)) return;
  const n = SOC.alertas.length + 1;
  const al = {
    id: "ALT-" + String(n).padStart(3, "0"),
    regla: regla.id,
    nombre: regla.nombre,
    objetivo,
    sev: regla.sev,
    mitre: regla.mitre,
    accion: regla.accion,
    hora: horaActual(),
  };
  SOC.alertas.push(al);
  SOC.tickets.push({
    id: "TCK-" + String(n).padStart(3, "0"),
    alerta: al.id,
    titulo: regla.nombre,
    prioridad: regla.sev,
    estado: 0,
    responsable: regla.sev === "Crítica" ? "Responsable de seguridad" : "Analista SOC",
  });
}

const ESTADOS_TICKET = ["Abierto", "En análisis", "Contenido", "Cerrado"];

function socAvanzarTicket(id) {
  const t = SOC.tickets.find((x) => x.id === id);
  if (t && t.estado < ESTADOS_TICKET.length - 1) t.estado++;
  socActualizarInsignia();
  socRender();
}

function socActualizarInsignia() {
  const el = document.getElementById("socCount");
  if (!el) return;
  const abiertos = SOC.tickets.filter((t) => t.estado < 3).length;
  el.textContent = abiertos;
  el.classList.toggle("hidden", abiertos === 0);
}

function socFiltrar() {
  SOC.filtro = document.getElementById("socFiltro").value;
  socRender();
}

function socLimpiar() {
  SOC.eventos = [];
  SOC.alertas = [];
  SOC.tickets = [];
  SOC.filtro = "Todas";
  socActualizarInsignia();
  if (document.getElementById("socBody")) socRender();
}

// Genera una secuencia de ejemplo para poder explicar el SOC sin recorrer todos los casos.
function socCampanaEjemplo() {
  socLog("Correo", "Media", "Mensaje de kairos-ayuda.example recibido por Carlos Ramírez", "correo");
  socLog("Phishing", "Alta", "Carlos abre el enlace del correo fraudulento", "url_phish_open", { cuenta: "carlos_demo" });
  socLog("Phishing", "Crítica", "Carlos entrega credenciales ficticias al portal falso", "cred_exposed", { cuenta: "carlos_demo" });
  for (let i = 1; i <= 4; i++)
    socLog("Acceso", "Media", "Intento fallido " + i + " sobre ventas_demo", "login_fail", { cuenta: "ventas_demo" });
  socLog("Acceso", "Media", "Ingreso a carlos_demo sin segundo factor", "login_ok_sin_mfa", { cuenta: "carlos_demo" });
  socLog("Permisos", "Alta", "Usuario de Ventas abre el informe de Administración", "acceso_no_autorizado", { cuenta: "lucia_demo" });
  socRender();
}

function socRender() {
  const cont = document.getElementById("socBody");
  if (!cont) return;
  cont.replaceChildren();

  const bloqueos = SOC.eventos.filter((e) => e.tipo === "bloqueo").length;
  const abiertos = SOC.tickets.filter((t) => t.estado < 3).length;
  const kpi = (titulo, valor) =>
    h("div", { class: "kpi" }, h("strong", null, valor), h("span", null, titulo));
  cont.append(
    h(
      "div",
      { class: "kpi-row" },
      kpi("Eventos registrados", SOC.eventos.length),
      kpi("Alertas generadas", SOC.alertas.length),
      kpi("Tickets abiertos", abiertos),
      kpi("Ataques bloqueados por controles", bloqueos),
    ),
  );

  // Patrones por tipo de evento
  const conteo = {};
  SOC.eventos.forEach((e) => {
    conteo[e.origen] = (conteo[e.origen] || 0) + 1;
  });
  const max = Math.max(1, ...Object.values(conteo));
  const barras = h("div", { class: "bars" });
  const claves = Object.keys(conteo);
  if (!claves.length) barras.append(h("p", { class: "muted small" }, "Todavía no hay eventos. Recorre los casos o genera una campaña de ejemplo."));
  claves.forEach((k) =>
    barras.append(
      h(
        "div",
        { class: "bar-row" },
        h("span", null, k),
        h("div", { class: "bar" }, h("i", { style: "width:" + Math.round((conteo[k] / max) * 100) + "%" })),
        h("b", null, conteo[k]),
      ),
    ),
  );
  cont.append(h("h3", null, "Eventos por origen"), barras);

  // Alertas
  cont.append(h("h3", null, "Alertas"));
  if (!SOC.alertas.length) cont.append(h("p", { class: "muted small" }, "Sin alertas."));
  else {
    const filas = SOC.alertas
      .slice()
      .sort((a, b) => SEV_ORDEN[a.sev] - SEV_ORDEN[b.sev])
      .map((a) =>
        h(
          "tr",
          null,
          h("td", null, a.id),
          h("td", null, a.hora),
          h("td", null, a.nombre),
          h("td", null, a.objetivo),
          h("td", null, h("span", { class: "sev sev-" + a.sev }, a.sev)),
          h("td", null, a.mitre),
          h("td", null, a.accion),
        ),
      );
    cont.append(
      h(
        "div",
        { class: "table-wrap" },
        h(
          "table",
          { class: "tabla" },
          h("thead", null, h("tr", null, ["ID", "Hora", "Detección", "Objetivo", "Severidad", "MITRE ATT&CK", "Acción recomendada"].map((x) => h("th", null, x)))),
          h("tbody", null, filas),
        ),
      ),
    );
  }

  // Tickets
  cont.append(h("h3", null, "Tickets de incidente"));
  if (!SOC.tickets.length) cont.append(h("p", { class: "muted small" }, "Sin tickets."));
  else {
    const filas = SOC.tickets.map((t) =>
      h(
        "tr",
        null,
        h("td", null, t.id),
        h("td", null, t.titulo),
        h("td", null, h("span", { class: "sev sev-" + t.prioridad }, t.prioridad)),
        h("td", null, h("span", { class: "estado e" + t.estado }, ESTADOS_TICKET[t.estado])),
        h("td", null, t.responsable),
        h(
          "td",
          null,
          t.estado < 3
            ? h("button", { class: "btn secondary mini", onclick: () => socAvanzarTicket(t.id) }, "Avanzar a " + ESTADOS_TICKET[t.estado + 1])
            : "—",
        ),
      ),
    );
    cont.append(
      h(
        "div",
        { class: "table-wrap" },
        h(
          "table",
          { class: "tabla" },
          h("thead", null, h("tr", null, ["Ticket", "Descripción", "Prioridad", "Estado", "Responsable", "Acción"].map((x) => h("th", null, x)))),
          h("tbody", null, filas),
        ),
      ),
    );
  }

  // Registro de eventos con filtro
  const sel = h(
    "select",
    { id: "socFiltro", class: "input-select", onchange: socFiltrar },
    ["Todas", "Crítica", "Alta", "Media", "Info"].map((s) => h("option", { value: s, selected: s === SOC.filtro }, s)),
  );
  cont.append(h("h3", null, "Registro de eventos"), h("label", { class: "field", for: "socFiltro" }, "Filtrar por severidad"), sel);
  const lista = SOC.eventos.filter((e) => SOC.filtro === "Todas" || e.sev === SOC.filtro);
  if (!lista.length) cont.append(h("p", { class: "muted small" }, "Sin eventos para este filtro."));
  else
    cont.append(
      h(
        "div",
        { class: "table-wrap" },
        h(
          "table",
          { class: "tabla" },
          h("thead", null, h("tr", null, ["Hora", "Origen", "Severidad", "Evento"].map((x) => h("th", null, x)))),
          h(
            "tbody",
            null,
            lista.slice(0, 60).map((e) =>
              h("tr", null, h("td", null, e.hora), h("td", null, e.origen), h("td", null, h("span", { class: "sev sev-" + e.sev }, e.sev)), h("td", null, e.msg)),
            ),
          ),
        ),
      ),
    );

  // Catálogo de reglas
  const reglas = [
    ["R1", "3 o más intentos fallidos sobre una misma cuenta en 120 s", "Alta", "T1110"],
    ...Object.values(REGLAS_DIRECTAS).map((r) => [r.id, r.nombre, r.sev, r.mitre]),
  ];
  cont.append(
    h("h3", null, "Reglas de detección activas"),
    h(
      "div",
      { class: "table-wrap" },
      h(
        "table",
        { class: "tabla" },
        h("thead", null, h("tr", null, ["Regla", "Condición", "Severidad", "MITRE"].map((x) => h("th", null, x)))),
        h("tbody", null, reglas.map((r) => h("tr", null, r.map((c, i) => h("td", null, i === 2 ? h("span", { class: "sev sev-" + c }, c) : c))))),
      ),
    ),
    h("p", { class: "muted small" }, "Son reglas fijas de demostración. Un SOC real combina reglas, correlación en un SIEM, inteligencia de amenazas y revisión de analistas."),
  );
}
