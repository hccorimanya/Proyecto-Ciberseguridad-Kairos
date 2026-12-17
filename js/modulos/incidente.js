// Caso 8 · Respuesta al incidente de phishing (guía paso a paso)
// Sigue el flujo NIST CSF 2.0 / SP 800-61r3 e ISO/IEC 27035-1. Los tiempos son simulados.
const INC_PASOS = [
  { id: "deteccion", nombre: "Detección", csf: "Detect (DE.AE)", rol: "Usuario y Analista SOC/TI" },
  { id: "analisis", nombre: "Análisis", csf: "Respond (RS.AN)", rol: "Analista SOC/TI" },
  { id: "contencion", nombre: "Contención", csf: "Respond (RS.MI)", rol: "Responsable de seguridad" },
  { id: "erradicacion", nombre: "Erradicación", csf: "Respond (RS.MI)", rol: "Analista SOC/TI" },
  { id: "recuperacion", nombre: "Recuperación", csf: "Recover (RC.RP)", rol: "Analista SOC/TI y Usuario" },
  { id: "notificacion", nombre: "Comunicación", csf: "Respond (RS.CO)", rol: "Dirección y Legal" },
  { id: "lecciones", nombre: "Lecciones aprendidas", csf: "Identify (ID.IM)", rol: "Todo el equipo" },
];

let INC;

function incNuevo() {
  INC = { paso: 0, min: 0, penal: 0, hist: [], tiempos: {}, intentosMal: 0, retro: "", reporte: "" };
}

function incHora(min) {
  const total = 9 * 60 + 12 + min;
  return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

function incRegistrar(txt) {
  INC.hist.push(incHora(INC.min) + " · " + INC.pasoNombre + ": " + txt);
}

function incAvanzar(minutos, txt) {
  INC.pasoNombre = INC_PASOS[INC.paso].nombre;
  INC.tiempos[INC.paso] = INC.min + minutos;
  INC.min += minutos;
  incRegistrar(txt);
  socLog("Respuesta", "Info", INC_PASOS[INC.paso].nombre + ": " + txt, "ir_paso");
  INC.paso++;
  incRender();
}

function incOpciones(nombre, opciones, onElegir) {
  const cont = h("div", { class: "opciones" });
  opciones.forEach((o, i) =>
    cont.append(
      h("label", { class: "opcion" }, h("input", { type: "radio", name: nombre, value: i }), " " + o.t),
    ),
  );
  const fb = h("div", { class: "message hidden", id: "incFb", "aria-live": "polite" });
  cont.append(
    h(
      "div",
      { class: "actions" },
      h(
        "button",
        {
          class: "btn",
          onclick: () => {
            const sel = document.querySelector('input[name="' + nombre + '"]:checked');
            if (!sel) {
              showMessage("incFb", "Elige una opción.", false);
              return;
            }
            onElegir(opciones[Number(sel.value)]);
          },
        },
        "Confirmar decisión",
      ),
    ),
    fb,
  );
  return cont;
}

function incChecklist(items, minimo, onOk, textoBtn) {
  const cont = h("div", { class: "opciones" });
  items.forEach((it, i) =>
    cont.append(h("label", { class: "opcion" }, h("input", { type: "checkbox", value: i, class: "inc-chk" }), " " + it.t)),
  );
  cont.append(
    h(
      "div",
      { class: "actions" },
      h(
        "button",
        {
          class: "btn",
          onclick: () => {
            const marcados = Array.from(document.querySelectorAll(".inc-chk:checked")).map((x) => items[Number(x.value)]);
            const malos = marcados.filter((m) => !m.ok);
            const buenos = marcados.filter((m) => m.ok);
            if (malos.length) {
              INC.penal += 10;
              showMessage("incFb", "Revisa: «" + malos[0].t + "» no es una acción adecuada. " + malos[0].why, false);
              return;
            }
            if (buenos.length < minimo) {
              showMessage("incFb", "Faltan acciones necesarias. Marca todas las que corresponden.", false);
              return;
            }
            onOk();
          },
        },
        textoBtn,
      ),
    ),
    h("div", { class: "message hidden", id: "incFb", "aria-live": "polite" }),
  );
  return cont;
}

function incPanelPaso() {
  const p = INC_PASOS[INC.paso];
  const caja = h("div", { class: "inc-paso" });
  caja.append(
    h("h3", null, "Paso " + (INC.paso + 1) + " de " + INC_PASOS.length + ": " + p.nombre),
    h("p", { class: "muted small" }, "Función CSF 2.0: " + p.csf + " · Quién actúa: " + p.rol),
  );

  if (p.id === "deteccion") {
    caja.append(
      h("p", null, "A las 09:12 Carlos Ramírez avisa a Sistemas: abrió un enlace de «actualización de contraseña» y escribió su clave. Al mismo tiempo, el SOC muestra la alerta de credenciales entregadas a un sitio falso."),
      h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => incAvanzar(0, "Se registra el incidente INC-001 (reporte de usuario + alerta del SOC)") }, "Registrar incidente INC-001")),
    );
  } else if (p.id === "analisis") {
    caja.append(
      h("p", null, "El analista revisa el correo, el dominio remitente y los accesos de la cuenta de Carlos. ¿Cómo clasificas el incidente?"),
      incOpciones(
        "analisis",
        [
          { t: "Baja: fue solo un correo sospechoso, no pasó nada", ok: false, why: "Carlos sí entregó su clave: hay credenciales expuestas." },
          { t: "Alta: una cuenta con credenciales entregadas; hay que contener antes de que se use", ok: true },
          { t: "Crítica: ya se perdió toda la información de la empresa", ok: false, why: "No hay evidencia de pérdida masiva; sobredimensionar consume recursos y genera alarma." },
        ],
        (o) => {
          if (!o.ok) {
            INC.penal += 10;
            showMessage("incFb", "No es la mejor clasificación. " + o.why, false);
            return;
          }
          incAvanzar(15, "Clasificado como severidad Alta: 1 cuenta afectada, credenciales entregadas");
        },
      ),
    );
  } else if (p.id === "contencion") {
    caja.append(
      h("p", null, "Cada minuto cuenta: el atacante podría ingresar con la clave de Carlos. ¿Qué decides?"),
      incOpciones(
        "contencion",
        [
          { t: "Apagar toda la red de Kairos hasta nuevo aviso", ok: false, why: "Detiene las operaciones (pedidos y almacén) y es desproporcionado para una sola cuenta." },
          { t: "Pedir a Carlos que cambie su clave cuando pueda, esta tarde", ok: false, why: "Demora demasiado y no revoca las sesiones ya abiertas." },
          { t: "Restablecer la clave, cerrar las sesiones activas, exigir MFA y bloquear el dominio kairos-ayuda.example", ok: true },
          { t: "Borrar el correo de la bandeja de Carlos y seguir", ok: false, why: "Elimina el mensaje, pero la clave ya fue entregada y sigue siendo válida." },
        ],
        (o) => {
          if (!o.ok) {
            INC.penal += 30;
            INC.intentosMal++;
            showMessage("incFb", "Decisión inadecuada (+30 min simulados). " + o.why, false);
            return;
          }
          incAvanzar(10 + INC.intentosMal * 30, "Contención: clave restablecida, sesiones revocadas, MFA exigido y dominio bloqueado");
        },
      ),
    );
  } else if (p.id === "erradicacion") {
    caja.append(
      h("p", null, "Contenida la cuenta, hay que eliminar lo que dejó el ataque. Marca las acciones correctas."),
      incChecklist(
        [
          { t: "Buscar el mismo correo en otros buzones y eliminarlo", ok: true },
          { t: "Revisar reglas de reenvío automático y accesos delegados en el buzón de Carlos", ok: true },
          { t: "Analizar el equipo de Carlos con el antivirus corporativo", ok: true },
          { t: "Formatear todos los equipos de la empresa", ok: false, why: "Es excesivo y destruiría evidencia útil." },
        ],
        3,
        () => incAvanzar(20, "Erradicación: correo retirado de otros buzones, reglas de reenvío revisadas, equipo analizado"),
        "Ejecutar erradicación",
      ),
    );
  } else if (p.id === "recuperacion") {
    caja.append(
      h("p", null, "Se vuelve a la operación normal con vigilancia reforzada."),
      incChecklist(
        [
          { t: "Devolver el acceso a Carlos con una clave nueva y MFA", ok: true },
          { t: "Monitorear la cuenta de forma reforzada durante 7 días", ok: true },
          { t: "Confirmar con Carlos y su jefe que el trabajo se desarrolla con normalidad", ok: true },
          { t: "Desactivar el SOC para que no genere más alertas", ok: false, why: "Reducir la vigilancia después de un incidente aumenta el riesgo." },
        ],
        3,
        () => incAvanzar(30, "Recuperación: acceso restituido con MFA, monitoreo reforzado por 7 días"),
        "Confirmar recuperación",
      ),
    );
  } else if (p.id === "notificacion") {
    caja.append(
      h("p", null, "Hay que informar a quien corresponde. ¿Qué haces?"),
      incOpciones(
        "notif",
        [
          { t: "No informar a nadie para no preocupar a la dirección", ok: false, why: "La dirección debe conocer el incidente para decidir y para cumplir obligaciones." },
          { t: "Informar a la Dirección y a Legal, y evaluar con Legal si el incidente cumple las condiciones para notificar a la autoridad (Ley 29733 y su reglamento; Marco de Confianza Digital) en el plazo que corresponda", ok: true },
          { t: "Publicar el incidente en redes sociales de inmediato con todos los detalles técnicos", ok: false, why: "La comunicación debe ser coordinada y sin revelar detalles que ayuden a otros atacantes." },
        ],
        (o) => {
          if (!o.ok) {
            INC.penal += 10;
            showMessage("incFb", "Decisión inadecuada. " + o.why, false);
            return;
          }
          incAvanzar(25, "Comunicación: Dirección y Legal informados; Legal evalúa la notificación a la autoridad");
        },
      ),
    );
  } else if (p.id === "lecciones") {
    caja.append(
      h("p", null, "Marca las mejoras que Kairos debe adoptar para reducir la probabilidad de repetir el incidente."),
      incChecklist(
        [
          { t: "Activar el filtro de URL y la autenticación multifactor para todo el personal", ok: true },
          { t: "Capacitar al personal con simulacros de phishing periódicos", ok: true },
          { t: "Actualizar el procedimiento de respuesta y los contactos del equipo", ok: true },
          { t: "Sancionar a Carlos públicamente para que sirva de ejemplo", ok: false, why: "Castigar desalienta el reporte temprano; es mejor una cultura de reporte sin represalias." },
        ],
        3,
        () => {
          INC.pasoNombre = "Lecciones aprendidas";
          INC.tiempos[INC.paso] = INC.min;
          incRegistrar("Se acuerdan las mejoras: filtro de URL, MFA, simulacros y actualización del procedimiento");
          socLog("Respuesta", "Info", "Lecciones aprendidas registradas para INC-001", "ir_paso");
          INC.paso++;
          incGenerarReporte();
          incRender();
        },
        "Cerrar el incidente",
      ),
    );
  }
  return caja;
}

function incGenerarReporte() {
  const controles = CONTROLES.filter((c) => c.get()).map((c) => c.nombre);
  const tr = INC.min;
  INC.reporte = [
    "INFORME DE INCIDENTE INC-001 · Distribuidora Kairos S.A.C. (simulación académica)",
    "Tipo: phishing con entrega de credenciales · Severidad: Alta · Estado: Cerrado",
    "",
    "Línea de tiempo (hora simulada):",
    ...INC.hist.map((x) => "- " + x),
    "",
    "Tiempo simulado desde el reporte hasta cerrar la recuperación: " + tr + " minutos (incluye " + INC.penal + " min por decisiones erradas).",
    "Controles activos en el simulador al cerrar: " + (controles.length ? controles.join("; ") : "ninguno"),
    "Impacto: 1 cuenta de usuario con credenciales expuestas; sin evidencia de pérdida de información en la simulación.",
    "Mejoras acordadas: filtro de URL y MFA para todo el personal, simulacros de phishing, actualización del procedimiento.",
    "Nota: todos los datos de este informe son ficticios y se generaron en un entorno de laboratorio.",
  ].join("\n");
}

function incCopiar() {
  const btn = document.getElementById("incCopiarBtn");
  const fin = (ok) => {
    btn.textContent = ok ? "Copiado" : "Selecciona el texto y cópialo (Ctrl+C)";
  };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(INC.reporte).then(() => fin(true), () => fin(false));
  else fin(false);
}

function incRender() {
  const cont = document.getElementById("incBody");
  if (!cont) return;
  if (!INC) incNuevo();
  cont.replaceChildren();

  // línea de pasos
  const linea = h("div", { class: "timeline" });
  INC_PASOS.forEach((p, i) =>
    linea.append(
      h(
        "div",
        { class: "tl-item" + (i < INC.paso ? " hecho" : i === INC.paso ? " actual" : "") },
        h("b", null, i + 1),
        h("span", null, p.nombre),
      ),
    ),
  );
  cont.append(linea);
  cont.append(
    h(
      "p",
      { class: "muted small" },
      "Hora simulada: " + incHora(INC.min) + " · Tiempo transcurrido: " + INC.min + " min",
    ),
  );

  if (INC.paso < INC_PASOS.length) cont.append(incPanelPaso());
  else {
    cont.append(
      h("div", { class: "message ok" }, h("strong", null, "Incidente cerrado."), " Tiempo total simulado: " + INC.min + " minutos."),
      h("h3", null, "Informe generado"),
      h("pre", { class: "reporte", id: "incReporte" }, INC.reporte),
      h("div", { class: "actions" }, h("button", { class: "btn", id: "incCopiarBtn", onclick: incCopiar }, "Copiar informe")),
    );
  }

  if (INC.hist.length && INC.paso < INC_PASOS.length) {
    cont.append(h("h3", null, "Bitácora del incidente"), h("ul", { class: "bitacora" }, INC.hist.map((x) => h("li", null, x))));
  }

  // tabla de roles
  cont.append(
    h("h3", null, "Equipo de respuesta y roles"),
    h(
      "div",
      { class: "table-wrap" },
      h(
        "table",
        { class: "tabla" },
        h("thead", null, h("tr", null, ["Rol", "Responsabilidad en el incidente"].map((x) => h("th", null, x)))),
        h(
          "tbody",
          null,
          [
            ["Usuario afectado", "Reportar de inmediato y no borrar evidencia"],
            ["Analista SOC/TI", "Monitorear, analizar y ejecutar la contención y erradicación técnica"],
            ["Responsable de seguridad", "Dirigir la respuesta y decidir la contención"],
            ["Dirección", "Aprobar decisiones de impacto y comunicación"],
            ["Legal", "Evaluar obligaciones de notificación (datos personales, autoridad)"],
          ].map((r) => h("tr", null, r.map((c) => h("td", null, c)))),
        ),
      ),
    ),
  );
}

function resetIncidente() {
  incNuevo();
  incRender();
}
