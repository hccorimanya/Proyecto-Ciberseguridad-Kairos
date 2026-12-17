// Caso 6 · Smishing (phishing por SMS) a un repartidor de Kairos
const SMS_USER = "marco_demo";

function openSms() {
  document.getElementById("smsMsg").classList.add("hidden");
  if (smsEnabled) {
    document.getElementById("smsBlocked").classList.remove("hidden");
    socLog("Móvil", "Info", "El MDM bloqueó el enlace kairos-rutas.example (destino fuera de la lista permitida)", "bloqueo", { cuenta: SMS_USER });
  } else {
    document.getElementById("smsForm").classList.remove("hidden");
    socLog("Móvil", "Media", "Marco abrió el enlace del SMS desde su celular", "sms_link", { cuenta: SMS_USER });
  }
}

function submitSms() {
  const u = document.getElementById("smsUser").value.trim();
  const p = document.getElementById("smsPass").value;
  if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(u) || !["clave_demo", "prueba123", "taller2026"].includes(p)) {
    showMessage("smsFeedback", "Usa un usuario inventado y una de las claves de laboratorio permitidas.", false);
    return;
  }
  document.getElementById("smsUser").value = "";
  document.getElementById("smsPass").value = "";
  document.getElementById("smsForm").classList.add("hidden");
  document.getElementById("smsDone").classList.remove("hidden");
  socLog("Móvil", "Alta", "Marco entregó credenciales ficticias (usuario " + u + ") al portal falso", "sms_cred", { cuenta: SMS_USER });
}

function resetSms() {
  ["smsBlocked", "smsForm", "smsDone", "smsFeedback"].forEach((id) =>
    document.getElementById(id).classList.add("hidden"),
  );
  document.getElementById("smsMsg").classList.remove("hidden");
  document.getElementById("smsUser").value = "";
  document.getElementById("smsPass").value = "";
}
