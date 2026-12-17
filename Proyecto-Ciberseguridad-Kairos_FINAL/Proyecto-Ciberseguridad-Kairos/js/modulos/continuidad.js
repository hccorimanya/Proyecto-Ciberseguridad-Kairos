// Impacto y continuidad (BIA). Los valores son supuestos ficticios del laboratorio.
const BIA = [
  { s: "Correo corporativo", rto: 4, rpo: 1, perdida: 400 },
  { s: "ERP y ventas", rto: 2, rpo: 0.25, perdida: 1500 },
  { s: "Portal de pedidos", rto: 4, rpo: 0.5, perdida: 1100 },
  { s: "Gestión de almacén (WMS)", rto: 3, rpo: 1, perdida: 900 },
  { s: "Facturación electrónica", rto: 4, rpo: 1, perdida: 600 },
  { s: "Pagos a proveedores", rto: 24, rpo: 4, perdida: 150 },
];

function continuidadRender() {
  const cont = document.getElementById("contBody");
  if (!cont || cont.dataset.listo) return;
  cont.dataset.listo = "1";
  cont.append(
    h("h3", null, "Análisis de impacto al negocio (BIA)"),
    h(
      "div",
      { class: "table-wrap" },
      h(
        "table",
        { class: "tabla" },
        h("thead", null, h("tr", null, ["Servicio", "RTO (h)", "RPO (h)", "Pérdida por hora"].map((x) => h("th", null, x)))),
        h("tbody", null, BIA.map((b) => h("tr", null, h("td", null, b.s), h("td", null, b.rto), h("td", null, b.rpo), h("td", null, soles(b.perdida))))),
      ),
    ),
    h("p", { class: "muted small" }, "RTO: tiempo máximo tolerable de caída. RPO: máxima pérdida de datos tolerable, medida en tiempo. Todos los valores son supuestos ficticios."),
    h("h3", null, "Calculadora de impacto"),
    h("label", { class: "field", for: "bSrv" }, "Servicio afectado"),
    h("select", { id: "bSrv", class: "input-select" }, BIA.map((b, i) => h("option", { value: i }, b.s))),
    h("label", { class: "field", for: "bHoras" }, "Horas de interrupción"),
    h("input", { id: "bHoras", type: "number", min: "0", max: "200", value: "6" }),
    h("label", { class: "field", for: "bResp" }, "Frecuencia de respaldo del servicio"),
    h("select", { id: "bResp", class: "input-select" },
      h("option", { value: "24" }, "Cada 24 horas"),
      h("option", { value: "4" }, "Cada 4 horas"),
      h("option", { value: "1" }, "Cada hora"),
      h("option", { value: "0.25" }, "Cada 15 minutos"),
    ),
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: continuidadCalcular }, "Calcular impacto")),
    h("div", { class: "message hidden", id: "bResultado", "aria-live": "polite" }),
    h("h3", null, "Gestión de crisis y ciberresiliencia"),
    h("ol", { class: "lista-pasos" },
      h("li", null, "Activar el comité de crisis (Dirección, Seguridad, Legal, Comunicaciones y Operaciones)."),
      h("li", null, "Decidir qué servicios se recuperan primero según el RTO de la tabla."),
      h("li", null, "Comunicar a clientes, proveedores y autoridades con un mensaje único y verificado."),
      h("li", null, "Operar con procedimientos manuales mínimos (pedidos en papel, despacho con lista impresa)."),
      h("li", null, "Restaurar desde respaldos probados y verificar su integridad antes de reconectar."),
      h("li", null, "Documentar la crisis y revisar el plan de continuidad."),
    ),
  );
}

function continuidadCalcular() {
  const b = BIA[Number(document.getElementById("bSrv").value)];
  const horas = Math.max(0, Number(document.getElementById("bHoras").value) || 0);
  const frec = Number(document.getElementById("bResp").value);
  const perdida = b.perdida * horas;
  const rtoOk = horas <= b.rto;
  const rpoOk = frec <= b.rpo;
  const txt =
    "Pérdida estimada: " + soles(perdida) + ". " +
    (rtoOk ? "La interrupción está dentro del RTO (" + b.rto + " h)." : "La interrupción SUPERA el RTO de " + b.rto + " h: se requiere activar el plan de crisis.") + " " +
    (rpoOk ? "El respaldo cumple el RPO (" + b.rpo + " h)." : "El respaldo NO cumple el RPO de " + b.rpo + " h: se podrían perder hasta " + frec + " h de datos.");
  showMessage("bResultado", txt, rtoOk && rpoOk);
}
