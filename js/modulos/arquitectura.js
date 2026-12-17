// Arquitectura de seguridad de Kairos por capas. Haz clic en un control para activarlo o desactivarlo.
const CAPAS = [
  { nombre: "Personas y dispositivos", items: [
    { t: "Capacitación y simulacros", ctrl: null, estado: "propuesto" },
    { t: "Celulares con MDM", ctrl: "sms" },
  ] },
  { nombre: "Correo y navegación", items: [
    { t: "Filtro de URL", ctrl: "url" },
    { t: "Verificación de proveedores", ctrl: "invoice" },
  ] },
  { nombre: "Identidad y acceso", items: [
    { t: "Contraseñas robustas", ctrl: "pw" },
    { t: "MFA", ctrl: "mfa" },
    { t: "Bloqueo de intentos", ctrl: "lock" },
    { t: "Roles y permisos", ctrl: "rbac" },
  ] },
  { nombre: "Aplicaciones y datos", items: [
    { t: "Hash con sal", ctrl: "hash" },
    { t: "Respaldos 3-2-1", ctrl: null, estado: "propuesto" },
  ] },
  { nombre: "Red e infraestructura", items: [
    { t: "Segmentación de red", ctrl: null, estado: "propuesto" },
    { t: "IoT aislado", ctrl: null, estado: "propuesto" },
  ] },
  { nombre: "Monitoreo y respuesta", items: [
    { t: "SOC y registro de eventos", ctrl: null, estado: "activo" },
    { t: "Plan de respuesta", ctrl: null, estado: "activo" },
  ] },
];

function svgEl(tag, attrs, texto) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
  if (texto != null) e.textContent = texto;
  return e;
}

function arquitecturaRender() {
  const cont = document.getElementById("arqBody");
  if (!cont) return;
  cont.replaceChildren();
  const W = 940, altoCapa = 78, sep = 10;
  const svg = svgEl("svg", { viewBox: "0 0 " + W + " " + (CAPAS.length * (altoCapa + sep) + 10), role: "img", "aria-label": "Arquitectura de seguridad por capas de Kairos", class: "arq-svg" });
  CAPAS.forEach((capa, ci) => {
    const y = 5 + ci * (altoCapa + sep);
    svg.append(svgEl("rect", { x: 5, y, width: W - 10, height: altoCapa, rx: 8, class: "arq-capa" }));
    svg.append(svgEl("text", { x: 18, y: y + 22, class: "arq-capa-t" }, capa.nombre));
    const n = capa.items.length;
    const ancho = (W - 40 - (n - 1) * 12) / n;
    capa.items.forEach((it, ii) => {
      const x = 20 + ii * (ancho + 12);
      let clase = "arq-item";
      let etiqueta;
      if (it.ctrl) {
        const on = getControl(it.ctrl);
        clase += on ? " on" : " off";
        etiqueta = on ? "Activo" : "Inactivo (clic para activar)";
      } else if (it.estado === "activo") {
        clase += " on";
        etiqueta = "Activo";
      } else {
        clase += " prop";
        etiqueta = "Propuesto";
      }
      const g = svgEl("g", { class: clase, tabindex: it.ctrl ? "0" : "-1", role: it.ctrl ? "button" : "img", "aria-label": it.t + ": " + etiqueta });
      g.append(svgEl("rect", { x, y: y + 32, width: ancho, height: 38, rx: 6 }));
      g.append(svgEl("text", { x: x + ancho / 2, y: y + 48, "text-anchor": "middle", class: "arq-t" }, it.t));
      g.append(svgEl("text", { x: x + ancho / 2, y: y + 63, "text-anchor": "middle", class: "arq-s" }, etiqueta));
      if (it.ctrl) {
        const alt = () => setControl(it.ctrl, !getControl(it.ctrl));
        g.addEventListener("click", alt);
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            alt();
          }
        });
      }
      svg.append(g);
    });
  });
  cont.append(
    svg,
    h("div", { class: "leyenda" },
      h("span", { class: "lg on" }, "Control activo"),
      h("span", { class: "lg off" }, "Control inactivo"),
      h("span", { class: "lg prop" }, "Propuesto (no simulado)"),
    ),
    h("p", { class: "muted small" }, "El modelo sigue el principio de defensa en profundidad: si una capa falla, la siguiente reduce el daño. Los controles de las capas de aplicaciones, red y personas marcados como propuestos se incluyen en el plan de mejora del informe."),
  );
}
