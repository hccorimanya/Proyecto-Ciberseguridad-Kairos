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
  document
    .getElementById("restrictedDoc")
    .classList.toggle("hidden", !allowed);
}

function resetRbac() {
  document.getElementById("roleSelect").value = "ventas";
  document.getElementById("restrictedDoc").classList.add("hidden");
  showMessage("rbacResult", "", false);
}
