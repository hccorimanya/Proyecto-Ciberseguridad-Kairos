let lockFails = 0, locked = false, lockEvents = [];

function renderLock() {
  document.getElementById("lockCounter").textContent =
    "Intentos fallidos: " +
    lockFails +
    " · " +
    (locked ? "CUENTA BLOQUEADA" : "Cuenta habilitada");
  const el = document.getElementById("lockHistory");
  el.replaceChildren();
  if (!lockEvents.length) {
    el.textContent = "Todavía no hay intentos.";
    return;
  }
  lockEvents.forEach((t) => {
    const p = document.createElement("p");
    p.textContent = t;
    el.append(p);
  });
}

function attemptLock(value) {
  const guess =
    typeof value === "string"
      ? value
      : document.getElementById("lockGuess").value;
  document.getElementById("lockGuess").value = "";
  if (locked) {
    showMessage(
      "lockResult",
      "ACCESO BLOQUEADO: se superó el límite de intentos.",
      false,
    );
    lockEvents.unshift("Intento rechazado por bloqueo");
    socLog("Acceso", "Info", "Intento rechazado: la cuenta ventas_demo está bloqueada", "bloqueo", { cuenta: "ventas_demo" });
    renderLock();
    return;
  }
  if (guess === "Ventas2026!") {
    showMessage(
      "lockResult",
      "ACCESO CONSEGUIDO: se introdujo la contraseña correcta.",
      true,
    );
    lockEvents.unshift("Contraseña correcta: acceso permitido");
    socLog("Acceso", "Info", "Ingreso correcto a ventas_demo", "login_ok", { cuenta: "ventas_demo" });
    lockFails = 0;
  } else {
    lockFails++;
    lockEvents.unshift("Intento fallido n.º " + lockFails);
    socLog("Acceso", "Media", "Intento fallido n.º " + lockFails + " sobre ventas_demo", "login_fail", { cuenta: "ventas_demo" });
    if (lockEnabled && lockFails >= 3) {
      locked = true;
      socLog("Acceso", "Info", "ventas_demo bloqueada automáticamente tras 3 errores", "bloqueo", { cuenta: "ventas_demo" });
      showMessage(
        "lockResult",
        "CUENTA BLOQUEADA tras 3 errores. Nuevos intentos serán rechazados, incluso con la clave correcta.",
        false,
      );
    } else {
      showMessage("lockResult", "CONTRASEÑA INCORRECTA", false);
    }
  }
  renderLock();
}

function resetLock() {
  lockFails = 0;
  locked = false;
  lockEvents = [];
  document.getElementById("lockGuess").value = "";
  showMessage("lockResult", "", false);
  renderLock();
}
