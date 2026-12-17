// Matriz de riesgos de Kairos (probabilidad × impacto, escala 1–5). Valores ficticios de laboratorio.
const RIESGOS = [
  { id: "V1", activo: "Correo y credenciales del personal", vuln: "Falta de filtro de URL y poca capacitación ante phishing", p: 4, i: 4, ctrl: "url", pr: 2, ir: 0, meta: "Filtro de URL + simulacros de phishing" },
  { id: "V2", activo: "Cuentas de usuario", vuln: "Contraseñas débiles o comunes", p: 4, i: 4, ctrl: "pw", pr: 2, ir: 0, meta: "Política de 15 caracteres y lista de claves prohibidas" },
  { id: "V3", activo: "Base de datos de usuarios", vuln: "Contraseñas almacenadas en texto plano", p: 3, i: 5, ctrl: "hash", pr: 0, ir: 2, meta: "Hash con sal (en producción, Argon2 o bcrypt)" },
  { id: "V4", activo: "Cuentas con acceso al ERP", vuln: "Sin segundo factor de autenticación", p: 3, i: 5, ctrl: "mfa", pr: 2, ir: 0, meta: "MFA para todo el personal" },
  { id: "V5", activo: "Portal y cuentas de ventas", vuln: "Sin límite de intentos de acceso", p: 4, i: 3, ctrl: "lock", pr: 3, ir: 0, meta: "Bloqueo tras 3 intentos fallidos" },
  { id: "V6", activo: "Informes de Administración", vuln: "Permisos excesivos entre áreas", p: 3, i: 4, ctrl: "rbac", pr: 2, ir: 0, meta: "Control de acceso por roles (mínimo privilegio)" },
  { id: "V7", activo: "Celulares de repartidores", vuln: "Sin control de enlaces en SMS (smishing)", p: 3, i: 3, ctrl: "sms", pr: 2, ir: 0, meta: "MDM con lista de destinos permitidos" },
  { id: "V8", activo: "Pagos a proveedores", vuln: "Cambios de cuenta bancaria sin verificación", p: 3, i: 5, ctrl: "invoice", pr: 2, ir: 0, meta: "Llamada al contacto registrado y doble aprobación" },
  { id: "V9", activo: "Red interna (oficina y almacén)", vuln: "Red plana sin segmentación", p: 2, i: 5, ctrl: null, pr: 1, ir: 0, meta: "Segmentar por VLAN: oficina, almacén, invitados" },
  { id: "V10", activo: "Respaldos del ERP", vuln: "Copias sin prueba de restauración", p: 2, i: 5, ctrl: null, pr: 1, ir: 0, meta: "Copias 3-2-1 y prueba trimestral de restauración" },
  { id: "V11", activo: "Escáneres y dispositivos IoT del almacén", vuln: "Credenciales de fábrica", p: 3, i: 3, ctrl: null, pr: 2, ir: 0, meta: "Cambiar claves y aislar en una red propia" },
];

function riesgoNivel(s) {
  if (s <= 4) return "Bajo";
  if (s <= 9) return "Medio";
  if (s <= 15) return "Alto";
  return "Crítico";
}

function riesgoResidual(r) {
  const activo = r.ctrl && getControl(r.ctrl);
  const p = activo ? Math.max(1, r.p - r.pr) : r.p;
  const i = activo ? Math.max(1, r.i - r.ir) : r.i;
  return { p, i, s: p * i, activo };
}

function mapaCalor(titulo, valores) {
  const mapa = h("div", { class: "heat" });
  for (let i = 5; i >= 1; i--) {
    mapa.append(h("div", { class: "heat-eje" }, i));
    for (let p = 1; p <= 5; p++) {
      const s = p * i;
      const ids = valores.filter((v) => v.p === p && v.i === i).map((v) => v.id);
      mapa.append(h("div", { class: "heat-celda n" + riesgoNivel(s) }, ids.join(" ")));
    }
  }
  mapa.append(h("div", { class: "heat-eje" }));
  for (let p = 1; p <= 5; p++) mapa.append(h("div", { class: "heat-eje" }, p));
  return h("div", { class: "heat-wrap" }, h("h4", null, titulo), mapa, h("p", { class: "muted small" }, "Eje vertical: impacto · Eje horizontal: probabilidad"));
}

function riesgosRender() {
  const cont = document.getElementById("riesgosBody");
  if (!cont) return;
  cont.replaceChildren();
  const res = RIESGOS.map((r) => ({ r, x: riesgoResidual(r) }));
  const inicial = RIESGOS.map((r) => ({ id: r.id, p: r.p, i: r.i }));
  const residual = res.map(({ r, x }) => ({ id: r.id, p: x.p, i: x.i }));
  cont.append(h("div", { class: "heat-par" }, mapaCalor("Riesgo inicial", inicial), mapaCalor("Riesgo residual (según controles activos)", residual)));

  const sumaIni = RIESGOS.reduce((a, r) => a + r.p * r.i, 0);
  const sumaRes = res.reduce((a, { x }) => a + x.s, 0);
  cont.append(
    h("div", { class: "kpi-row" },
      h("div", { class: "kpi" }, h("strong", null, sumaIni), h("span", null, "Puntaje total inicial")),
      h("div", { class: "kpi" }, h("strong", null, sumaRes), h("span", null, "Puntaje total residual")),
      h("div", { class: "kpi" }, h("strong", null, Math.round((1 - sumaRes / sumaIni) * 100) + " %"), h("span", null, "Reducción del riesgo")),
    ),
  );

  const filas = res.map(({ r, x }) =>
    h(
      "tr",
      null,
      h("td", null, r.id),
      h("td", null, r.activo),
      h("td", null, r.vuln),
      h("td", null, r.p + "×" + r.i + " = " + r.p * r.i, " ", h("span", { class: "nv n" + riesgoNivel(r.p * r.i) }, riesgoNivel(r.p * r.i))),
      h("td", null, r.meta),
      h("td", null, x.p + "×" + x.i + " = " + x.s, " ", h("span", { class: "nv n" + riesgoNivel(x.s) }, riesgoNivel(x.s))),
      h("td", null, r.ctrl ? (x.activo ? "Mitigado" : "Abierto") : "Propuesto"),
    ),
  );
  cont.append(
    h("h3", null, "Registro de riesgos"),
    h(
      "div",
      { class: "table-wrap" },
      h(
        "table",
        { class: "tabla" },
        h("thead", null, h("tr", null, ["ID", "Activo", "Vulnerabilidad", "Inicial (P×I)", "Control / meta", "Residual (P×I)", "Estado"].map((x) => h("th", null, x)))),
        h("tbody", null, filas),
      ),
    ),
    h("p", { class: "muted small" }, "Los riesgos V9–V11 están como propuesta: no tienen un control simulado, por lo que su residual coincide con el inicial hasta que se implementen. Valores de probabilidad e impacto estimados por el grupo para el laboratorio."),
  );
}
