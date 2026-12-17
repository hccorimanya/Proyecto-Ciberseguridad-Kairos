let pwStored = "123456";
let pwSal = "";
let dbFugada = false;
const DICCIONARIO = ["123456", "password", "qwerty", "admin123", "clave123", "12345678", "123456789", "password123", "kairos123", "ventas2026"];

function tryLogin() {
  const guess = document.getElementById("pwGuess").value;
  const ok = guess === pwStored;
  showMessage(
    "pwAttackResult",
    ok
      ? "ACCESO CONSEGUIDO: el atacante acertó la contraseña de la cuenta de prueba."
      : "ACCESO DENEGADO: la contraseña no coincide con la cuenta de prueba.",
    ok,
  );
  if (ok) socLog("Acceso", "Alta", "Ingreso a carlos_demo con una contraseña de la lista de claves comunes", "login_ok_clave_debil", { cuenta: "carlos_demo" });
  else socLog("Acceso", "Media", "Intento fallido sobre carlos_demo", "login_fail", { cuenta: "carlos_demo" });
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
    (val.length < 15 || common.includes(val.toLowerCase()))
  ) {
    showMessage(
      "pwSaveResult",
      "CONTRASEÑA RECHAZADA: la política exige al menos 15 caracteres y prohíbe claves comunes.",
      false,
    );
    return;
  }
  pwStored = val;
  pwSal = generarSal();
  renderPwDb();
  socLog("Gobernanza", "Info", "Se cambió la contraseña de carlos_demo", "cambio_clave", { cuenta: "carlos_demo" });
  showMessage(
    "pwSaveResult",
    "CONTRASEÑA ACTUALIZADA: vuelve a probar el intento de acceso con 123456.",
    true,
  );
  document.getElementById("pwNew").value = "";
}

function resetPasswordCase() {
  pwStored = "123456";
  pwSal = generarSal();
  dbFugada = false;
  document.getElementById("pwGuess").value = "";
  document.getElementById("pwNew").value = "";
  showMessage("pwAttackResult", "", false);
  showMessage("pwSaveResult", "", false);
  document.getElementById("pwLeak").classList.add("hidden");
  restaurarDocumento();
  renderPwDb();
}

// Vista de la base de datos: cómo se guarda la contraseña según el control de hash
function renderPwDb() {
  const cont = document.getElementById("pwDb");
  if (!cont) return;
  if (!pwSal) pwSal = generarSal();
  const guardado = hashEnabled ? sha256Hex(pwSal + pwStored) : pwStored;
  cont.replaceChildren(
    h("div", { class: "table-wrap" }, h("table", { class: "tabla" },
      h("thead", null, h("tr", null, ["usuario", "sal", "contraseña almacenada"].map((x) => h("th", null, x)))),
      h("tbody", null, h("tr", null, h("td", null, "carlos_demo"), h("td", null, hashEnabled ? pwSal : "—"), h("td", { class: "mono" }, guardado))),
    )),
    h("p", { class: "muted small" }, hashEnabled ? "Almacenada como SHA-256(sal + contraseña)." : "Almacenada en texto plano: cualquiera con acceso a la base la lee."),
  );
}

function fugarBaseDatos() {
  dbFugada = true;
  const cont = document.getElementById("pwLeak");
  cont.replaceChildren();
  socLog("Datos", "Alta", "Fuga simulada de la tabla de usuarios", "info");
  if (!hashEnabled) {
    cont.append(h("div", { class: "message bad" }, "El atacante lee directamente la contraseña: " + pwStored));
    cont.classList.remove("hidden");
    return;
  }
  const objetivo = sha256Hex(pwSal + pwStored);
  const hallada = DICCIONARIO.find((w) => sha256Hex(pwSal + w) === objetivo);
  cont.append(h("div", { class: "message " + (hallada ? "bad" : "ok") },
    "El atacante obtiene un hash, no la contraseña. Prueba un diccionario de claves comunes con la sal: " +
    (hallada ? "CONTRASEÑA DESCUBIERTA («" + hallada + "»). El hash no protege una contraseña débil." : "no logra descubrirla. La combinación hash + contraseña robusta resiste el ataque de diccionario."),
  ));
  cont.classList.remove("hidden");
}

// Verificador de integridad con SHA-256
const DOC_REFERENCIA = "Orden de compra OC-2026-044: 120 cajas, total S/ 8 900, cuenta registrada del proveedor.";
let hashReferencia = "";

function calcularIntegridad() {
  if (!hashReferencia) hashReferencia = sha256Hex(DOC_REFERENCIA);
  const texto = document.getElementById("docTexto").value;
  const hash = sha256Hex(texto);
  const igual = hash === hashReferencia;
  document.getElementById("docHash").textContent = hash;
  showMessage("docResultado", igual ? "INTEGRIDAD CORRECTA: el documento no fue modificado." : "DOCUMENTO ALTERADO: el hash no coincide con el original.", igual);
  socLog("Datos", igual ? "Info" : "Media", igual ? "Verificación de integridad correcta" : "Verificación de integridad: documento alterado", "integridad");
}

function restaurarDocumento() {
  document.getElementById("docTexto").value = DOC_REFERENCIA;
  document.getElementById("docHash").textContent = "—";
  showMessage("docResultado", "", false);
}
