const pages = [
  "home",
  "controls",
  "case1",
  "case2",
  "case3",
  "case4",
  "case5",
];
const names = {
  home: "Panel de casos",
  controls: "Controles de seguridad",
  case1: "Caso 1 · Phishing",
  case2: "Caso 2 · Contraseñas débiles",
  case3: "Caso 3 · MFA",
  case4: "Caso 4 · Intentos de acceso",
  case5: "Caso 5 · Permisos",
};

function navigate(id) {
  pages.forEach((p) =>
    document.getElementById(p).classList.toggle("hidden", p !== id),
  );
  document.getElementById("breadcrumb").textContent =
    "Inicio / " + names[id];
  refresh();
  window.scrollTo(0, 0);
}

function showMessage(id, text, ok) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className =
    "message" + (ok ? " ok" : " bad") + (text ? "" : " hidden");
}

function resetDemo() {
  urlEnabled = false;
  pwEnabled = false;
  mfaEnabled = false;
  lockEnabled = false;
  rbacEnabled = false;
  resetPasswordCase();
  resetPhish();
  resetMfa();
  resetLock();
  resetRbac();
  navigate("home");
}

refresh();
