// Caso 7 · Fraude de factura de proveedor (BEC). Todos los datos son ficticios.
const FACTURA = { numero: "F001-00892", monto: 18450, proveedor: "Logística Andina SAC (ficticio)" };
let provEstado = "inicio"; // inicio | retenido | verificado | pagado_fraude | pagado_ok

function provMostrar(estado) {
  provEstado = estado;
  const aviso = document.getElementById("provResultado");
  const verif = document.getElementById("provVerificar");
  const pagarOk = document.getElementById("provPagarOk");
  verif.classList.toggle("hidden", estado !== "retenido");
  pagarOk.classList.toggle("hidden", estado !== "verificado");
  const textos = {
    inicio: ["", false],
    retenido: ["PAGO RETENIDO: el cambio de cuenta bancaria requiere verificación por un canal independiente y una segunda aprobación.", false],
    verificado: ["FRAUDE CONFIRMADO: el contacto registrado del proveedor niega haber pedido el cambio. La factura se paga solo a la cuenta registrada.", true],
    pagado_fraude: ["PAGO EJECUTADO A LA CUENTA NUEVA: " + soles(FACTURA.monto) + " transferidos a una cuenta del atacante (simulación). El dinero ya salió de Kairos.", false],
    pagado_ok: ["PAGO CORRECTO a la cuenta registrada del proveedor. Incidente evitado.", true],
  };
  showMessage("provResultado", textos[estado][0], textos[estado][1]);
}

function aprobarPago() {
  if (provEstado === "pagado_fraude" || provEstado === "pagado_ok") return;
  if (invoiceEnabled) {
    provMostrar("retenido");
    socLog("Finanzas", "Info", "Pago de " + FACTURA.numero + " retenido: cambio de cuenta sin verificar", "bloqueo");
  } else {
    provMostrar("pagado_fraude");
    socLog("Finanzas", "Crítica", "Se pagó " + soles(FACTURA.monto) + " de la factura " + FACTURA.numero + " a una cuenta bancaria nueva sin verificar", "pago_cuenta_nueva");
  }
}

function verificarProveedor() {
  provMostrar("verificado");
  socLog("Finanzas", "Info", "Llamada al contacto registrado: el proveedor niega el cambio de cuenta (fraude evitado)", "bloqueo");
}

function pagarCuentaRegistrada() {
  provMostrar("pagado_ok");
}

function resetProveedor() {
  provMostrar("inicio");
}
