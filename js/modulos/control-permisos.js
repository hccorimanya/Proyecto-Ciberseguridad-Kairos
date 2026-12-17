function attemptResource() {
  const role = document.getElementById("roleSelect").value;
  const allowed = !rbacEnabled || role === "admin";
  showMessage(
    "rbacResult",
    allowed
      ? role === "ventas"
        ? "ACCEDIDO: Pudo acceder al informe reservado de Administración"
        : "ACCESO AUTORIZADO: Administración puede consultar el informe."
      : "ACCESO DENEGADO: el rol Ventas no tiene permiso para consultar este informe.",
    allowed,
  );
  if (!allowed) socLog("Permisos", "Info", "Acceso denegado al informe reservado para el rol Ventas", "bloqueo", { cuenta: "lucia_demo" });
  else if (role === "ventas") socLog("Permisos", "Alta", "Lucía (Ventas) abrió el informe reservado de Administración", "acceso_no_autorizado", { cuenta: "lucia_demo" });
  document
    .getElementById("restrictedDoc")
    .classList.toggle("hidden", !allowed);
}

function resetRbac() {
  document.getElementById("roleSelect").value = "ventas";
  document.getElementById("restrictedDoc").classList.add("hidden");
  showMessage("rbacResult", "", false);
}
