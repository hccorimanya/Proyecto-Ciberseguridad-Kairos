let pwStored = "123456";

function tryLogin() {
  const guess = document.getElementById("pwGuess").value;
  showMessage(
    "pwAttackResult",
    guess === pwStored
      ? "ACCESO CONSEGUIDO: el atacante acertó la contraseña de la cuenta de prueba."
      : "ACCESO DENEGADO: la contraseña no coincide con la cuenta de prueba.",
    guess === pwStored,
  );
  document.getElementById("pwGuess").value = "";
}

function savePassword() {
  const val = document.getElementById("pwNew").value;
  const common = [
    "123456",
    "password",
    "qwerty",
    "admin123",
    "clave123",
    "12345678",
    "123456789",
    "password123",
  ];
  if (!val) {
    showMessage(
      "pwSaveResult",
      "Introduce una contraseña de laboratorio.",
      false,
    );
    return;
  }
  if (
    pwEnabled &&
    (val.length < 12 || common.includes(val.toLowerCase()))
  ) {
    showMessage(
      "pwSaveResult",
      "CONTRASEÑA RECHAZADA: la política exige al menos 12 caracteres y prohíbe claves comunes.",
      false,
    );
    return;
  }
  pwStored = val;
  showMessage(
    "pwSaveResult",
    "CONTRASEÑA ACTUALIZADA: vuelve a probar el intento de acceso con 123456.",
    true,
  );
  document.getElementById("pwNew").value = "";
}

function resetPasswordCase() {
  pwStored = "123456";
  document.getElementById("pwGuess").value = "";
  document.getElementById("pwNew").value = "";
  showMessage("pwAttackResult", "", false);
  showMessage("pwSaveResult", "", false);
}
