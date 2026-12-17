# Laboratorio Kairos · Ciberseguridad y respuesta ante incidentes

Simulador educativo de **Distribuidora Kairos S.A.C.** (empresa ficticia) para el curso *Ciberseguridad y Respuesta ante Incidentes* de la Universidad Autónoma del Perú. Grupo 9.

Es una página estática (HTML, CSS y JavaScript). No necesita servidor, base de datos ni instalar nada. **Todos los datos son ficticios y no se realiza ningún ataque real.**

## Cómo ejecutarlo

### Opción 1: en tu computadora
Descarga el repositorio y abre `index.html` con doble clic (Chrome, Edge o Firefox).

### Opción 2: publicarlo en GitHub Pages
1. Sube todos los archivos a la raíz de un repositorio de GitHub (rama `main`).
2. Entra a **Settings → Pages**.
3. En **Build and deployment** elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. Espera uno o dos minutos. La dirección será `https://TU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.

Todas las rutas son relativas y no se usan librerías externas, por eso funciona igual en local y en GitHub Pages. El archivo `.nojekyll` evita que GitHub procese los archivos.

## Qué contiene

| Sección | Tema del curso |
|---|---|
| Caso 1 · Phishing (con análisis OSINT del remitente) | Amenazas, ingeniería social, ciberinteligencia |
| Caso 2 · Contraseñas débiles (hash con sal y verificador SHA-256) | Criptografía, gestión de credenciales |
| Caso 3 · MFA | Gestión de accesos |
| Caso 4 · Intentos de acceso | Ataques de fuerza bruta y detección |
| Caso 5 · Permisos por rol | Control de acceso, mínimo privilegio |
| Caso 6 · Smishing | Seguridad móvil |
| Caso 7 · Fraude de factura | Cadena de suministro |
| Respuesta al incidente | Gestión de incidentes: flujo y roles, NIST CSF 2.0, ISO/IEC 27035 |
| Centro SOC | CyberSOC: eventos, reglas, alertas y tickets |
| Matriz de riesgos | Gestión de riesgos y de vulnerabilidades |
| Impacto y continuidad | BIA, RTO, RPO, gestión de crisis |
| Arquitectura de seguridad | Arquitectura por capas y defensa en profundidad |

Panel **Controles de seguridad**: ocho controles que se activan o desactivan. Su efecto se ve en los casos, en la matriz de riesgos, en la arquitectura y en el SOC.

## Estructura

```
index.html          Página única con todas las secciones
css/styles.css      Estilos
js/util.js          Funciones comunes
js/app.js           Navegación
js/controles.js     Estado de los controles
js/modulos/         Un archivo por caso o módulo (phishing, contrasenas, sha256, soc, incidente, riesgos, ...)
assets/             Logotipo
```

## Cómo usarlo en la exposición
1. Inicio → **Desactivar todos** los controles y recorrer un ataque (por ejemplo, el Caso 1).
2. Abrir el **Centro SOC** y mostrar la alerta y el ticket generados.
3. Ir a **Respuesta al incidente** y completar los pasos.
4. Activar los controles y repetir el ataque para mostrar que queda bloqueado.
5. Mostrar la **Matriz de riesgos** y la **Arquitectura** con los controles activos.

## Limitaciones
- Es una demostración: los controles están simulados en JavaScript y no modifican ningún sistema real.
- La detección del SOC usa reglas fijas, no inteligencia artificial.
- SHA-256 se usa solo para fines didácticos. En un sistema real las contraseñas se guardan con algoritmos lentos como Argon2 o bcrypt.
- Los resultados de SPF/DKIM/DMARC, la antigüedad del dominio, los montos y los tiempos son valores simulados.
- Los valores de probabilidad, impacto, RTO, RPO y pérdidas son supuestos del grupo.
