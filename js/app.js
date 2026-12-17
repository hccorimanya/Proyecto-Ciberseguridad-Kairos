let paginaActual = "home";
const pages = [
  "home", "controls", "case1", "case2", "case3", "case4", "case5",
  "case6", "case7", "incidente", "soc", "riesgos", "continuidad", "arquitectura",
];
const names = {
  home: "Panel de casos",
  controls: "Controles de seguridad",
  case1: "Caso 1 · Phishing",
  case2: "Caso 2 · Contraseñas débiles",
  case3: "Caso 3 · MFA",
  case4: "Caso 4 · Intentos de acceso",
  case5: "Caso 5 · Permisos",
  case6: "Caso 6 · Smishing",
  case7: "Caso 7 · Fraude de factura",
  incidente: "Respuesta al incidente",
  soc: "Centro SOC",
  riesgos: "Matriz de riesgos",
  continuidad: "Impacto y continuidad",
  arquitectura: "Arquitectura de seguridad",
};

function navigate(id) {
  paginaActual = id;
  pages.forEach((p) =>
    document.getElementById(p).classList.toggle("hidden", p !== id),
  );
  document.getElementById("breadcrumb").textContent = "Inicio / " + names[id];
  refresh();
  if (id === "soc") socRender();
  if (id === "incidente") incRender();
  if (id === "riesgos") riesgosRender();
  if (id === "continuidad") continuidadRender();
  if (id === "arquitectura") arquitecturaRender();
  window.scrollTo(0, 0);
}

function showMessage(id, text, ok) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = "message" + (ok ? " ok" : " bad") + (text ? "" : " hidden");
}

function resetDemo() {
  CONTROLES.forEach((c) => c.set(false));
  resetPasswordCase();
  resetPhish();
  resetMfa();
  resetLock();
  resetRbac();
  resetSms();
  resetProveedor();
  resetIncidente();
  socLimpiar();
  navigate("home");
}

incNuevo();
refresh();
socActualizarInsignia();
