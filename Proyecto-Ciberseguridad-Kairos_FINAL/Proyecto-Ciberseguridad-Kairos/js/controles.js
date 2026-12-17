// Estado de los controles de seguridad. Todos están desactivados al iniciar.
let urlEnabled = false,
  pwEnabled = false,
  hashEnabled = false,
  mfaEnabled = false,
  lockEnabled = false,
  rbacEnabled = false,
  smsEnabled = false,
  invoiceEnabled = false;

const CONTROLES = [
  { k: "url", nombre: "Bloqueo de URL (navegación segura)", get: () => urlEnabled, set: (v) => (urlEnabled = v), policy: "urlPolicy", status: "urlStatus", badge: "phishBadge" },
  { k: "pw", nombre: "Política de contraseñas", get: () => pwEnabled, set: (v) => (pwEnabled = v), policy: "pwPolicy", status: "pwStatus", badge: "pwBadge" },
  { k: "hash", nombre: "Hash con sal para contraseñas", get: () => hashEnabled, set: (v) => (hashEnabled = v), policy: "hashPolicy", status: "hashStatus", badge: "hashBadge" },
  { k: "mfa", nombre: "Autenticación multifactor (MFA)", get: () => mfaEnabled, set: (v) => (mfaEnabled = v), policy: "mfaPolicy", status: "mfaStatus", badge: "mfaBadge" },
  { k: "lock", nombre: "Bloqueo por intentos fallidos", get: () => lockEnabled, set: (v) => (lockEnabled = v), policy: "lockPolicy", status: "lockStatus", badge: "lockBadge" },
  { k: "rbac", nombre: "Control de acceso por roles", get: () => rbacEnabled, set: (v) => (rbacEnabled = v), policy: "rbacPolicy", status: "rbacStatus", badge: "rbacBadge" },
  { k: "sms", nombre: "Lista de destinos permitidos en celulares (MDM)", get: () => smsEnabled, set: (v) => (smsEnabled = v), policy: "smsPolicy", status: "smsStatus", badge: "smsBadge" },
  { k: "invoice", nombre: "Verificación de cambios de cuenta de proveedores", get: () => invoiceEnabled, set: (v) => (invoiceEnabled = v), policy: "invoicePolicy", status: "invoiceStatus", badge: "invoiceBadge" },
];

function getControl(k) {
  return CONTROLES.find((c) => c.k === k).get();
}

function setControl(k, valor) {
  const c = CONTROLES.find((x) => x.k === k);
  if (c.get() === valor) return;
  c.set(valor);
  if (k === "mfa") resetMfa();
  if (k === "lock") resetLock();
  if (k === "rbac") resetRbac();
  if (k === "pw") showMessage("pwSaveResult", "", false);
  if (k === "sms") resetSms();
  if (k === "invoice") resetProveedor();
  if (k === "hash") renderPwDb();
  socLog("Gobernanza", "Info", c.nombre + (valor ? " activado" : " desactivado"), "control");
  refresh();
}

function toggleControl(k) {
  const c = CONTROLES.find((x) => x.k === k);
  setControl(k, document.getElementById(c.policy).checked);
}

function setTodosControles(valor) {
  CONTROLES.forEach((c) => setControl(c.k, valor));
}

function refresh() {
  CONTROLES.forEach((c) => {
    const on = c.get();
    document.getElementById(c.policy).checked = on;
    document.getElementById(c.status).textContent = on
      ? "Estado: protección activada"
      : "Estado: protección desactivada";
    badge(c.badge, on);
  });
  const act = CONTROLES.filter((c) => c.get()).length;
  const res = document.getElementById("ctrlResumen");
  if (res) res.textContent = act + " de " + CONTROLES.length + " controles activos";
  renderEvents();
  renderLock();
  renderPwDb();
  if (typeof paginaActual !== "undefined") {
    if (paginaActual === "riesgos") riesgosRender();
    if (paginaActual === "arquitectura") arquitecturaRender();
  }
}

function badge(id, enabled) {
  const el = document.getElementById(id);
  el.textContent = enabled ? "Activado" : "Desactivado";
  el.className = "status" + (enabled ? "" : " off");
}
