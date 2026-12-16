function resetMfa() {
  document.getElementById("mfaPass").value = "";
  document.getElementById("mfaCode").value = "";
  document.getElementById("mfaChallenge").classList.add("hidden");
  document.getElementById("ownerCode").classList.add("hidden");
  showMessage("mfaResult", "", false);
}

function attemptMfa() {
  const pass = document.getElementById("mfaPass").value;
  document.getElementById("mfaChallenge").classList.add("hidden");
  if (pass !== "Kairos123!") {
    showMessage(
      "mfaResult",
      "ACCESO DENEGADO: contraseña incorrecta.",
      false,
    );
    return;
  }
  if (!mfaEnabled) {
    showMessage(
      "mfaResult",
      "ACCESO CONSEGUIDO: la contraseña comprometida fue suficiente para entrar.",
      true,
    );
    return;
  }
  document.getElementById("mfaChallenge").classList.remove("hidden");
  showMessage(
    "mfaResult",
    "SEGUNDA VERIFICACIÓN REQUERIDA: el atacante no puede entrar solo con la contraseña.",
    false,
  );
}

function verifyMfa() {
  const code = document.getElementById("mfaCode").value.trim();
  showMessage(
    "mfaResult",
    code === "482913"
      ? "ACCESO LEGÍTIMO CONSEGUIDO: el titular introdujo el código de demostración."
      : "ACCESO DENEGADO: código ausente o incorrecto.",
    code === "482913",
  );
}

function showOwnerCode() {
  document.getElementById("ownerCode").classList.remove("hidden");
}
