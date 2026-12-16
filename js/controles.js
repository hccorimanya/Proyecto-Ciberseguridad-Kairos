let urlEnabled = false, pwEnabled = false, mfaEnabled = false, lockEnabled = false, rbacEnabled = false;

function refresh() {
  document.getElementById("urlPolicy").checked = urlEnabled;
  document.getElementById("pwPolicy").checked = pwEnabled;
  document.getElementById("urlStatus").textContent = urlEnabled
    ? "Estado: protección activada"
    : "Estado: protección desactivada";
  document.getElementById("pwStatus").textContent = pwEnabled
    ? "Estado: política activada"
    : "Estado: política desactivada";
  badge("phishBadge", urlEnabled);
  badge("pwBadge", pwEnabled);
  renderEvents();
  ["mfa", "lock", "rbac"].forEach((k) => {
    const on = { mfa: mfaEnabled, lock: lockEnabled, rbac: rbacEnabled }[
      k
    ];
    document.getElementById(k + "Policy").checked = on;
    document.getElementById(k + "Status").textContent = on
      ? "Estado: protección activada"
      : "Estado: protección desactivada";
    badge(k + "Badge", on);
  });
  renderLock();
}

function badge(id, enabled) {
  const el = document.getElementById(id);
  el.textContent = enabled ? "Activado" : "Desactivado";
  el.className = "status" + (enabled ? "" : " off");
}

function toggleUrl() {
  urlEnabled = document.getElementById("urlPolicy").checked;
  refresh();
}

function togglePasswordPolicy() {
  pwEnabled = document.getElementById("pwPolicy").checked;
  refresh();
  showMessage("pwSaveResult", "", false);
}

function togglePolicy(k) {
  const value = document.getElementById(k + "Policy").checked;
  if (k === "mfa") {
    mfaEnabled = value;
    resetMfa();
  }
  if (k === "lock") {
    lockEnabled = value;
    resetLock();
  }
  if (k === "rbac") {
    rbacEnabled = value;
    resetRbac();
  }
  refresh();
}
