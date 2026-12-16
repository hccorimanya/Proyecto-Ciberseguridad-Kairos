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
    lockFails = 0;
  } else {
    lockFails++;
    lockEvents.unshift("Intento fallido n.º " + lockFails);
    if (lockEnabled && lockFails >= 3) {
      locked = true;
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

function tryThreeWrong() {
  for (let i = 0; i < 3; i++) attemptLock("error_demo_" + i);
}

function resetLock() {
  lockFails = 0;
  locked = false;
  lockEvents = [];
  document.getElementById("lockGuess").value = "";
  showMessage("lockResult", "", false);
  renderLock();
}
