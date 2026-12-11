# Integración inicial del núcleo inteligente de Raptor Engine

**Fecha:** 2026-12-11  
**Rama:** `work/raptor-ai-core-2026-12-11`  
**Base:** `e105abab7c2819f37054dc7e40fe382b5b3af60b`

## Qué se integra en esta fase

- `raptor-core.js` ofrece una entrada central para el razonamiento local existente y un router de proveedores con orden por tipo de tarea.
- `learning-ui.js` solicita el razonamiento de esa entrada central al preparar las propuestas heurísticas y muestra hechos, hipótesis, alternativas, pasos y límites.
- El razonamiento continúa usando `reasonAboutIssue()` y la memoria de `learning.js`; no se crea otra memoria ni otro almacenamiento.
- El router implementa fallback, timeout, cancelación, validación de respuestas y redacción de secretos.

## Qué no está conectado todavía

- No hay pasarela remota configurada. Las consultas externas fallan de forma cerrada y no transmiten datos.
- No se guardan claves API en localStorage, IndexedDB ni archivos.
- No se ejecuta código generado por modelos ni se aplican cambios sugeridos.
- No se ha probado ninguna clave real ni una llamada de red a proveedores.

## Motivo de la pasarela segura

OpenAI advierte que las claves API no deben exponerse en código de navegador y recomienda cargarlas desde un entorno de servidor. Anthropic recomienda llamar a su API desde un backend; su cabecera de acceso directo desde navegador existe, pero implica exponer la credencial en el cliente. Por tanto, esta PWA no debe pedir ni persistir claves API directamente. La siguiente fase de proveedores necesita un gateway de servidor con secretos protegidos, autenticación y límites de uso.

## Contrato del router

- Tareas: `code`, `analysis`, `general`.
- Rutas: código = DeepSeek → Claude → OpenAI; análisis = Claude → OpenAI → DeepSeek; general = OpenAI → DeepSeek → Claude.
- Un transporte externo se inyecta como función y debe llamar a una pasarela segura. El router no contiene credenciales ni URLs de proveedores.
- Cada envío exige `consent: true`, redacta patrones conocidos y aplica límites de tamaño.
- El resultado es texto no confiable: nunca se ejecuta ni se convierte automáticamente en un parche.

## Validación prevista

Las pruebas cubren orden de rutas, fallback, timeout, cancelación, consentimiento, redacción, límites y reutilización del razonamiento local. CI debe ejecutar la suite completa antes de aceptar esta fase.


## Revisión de consultas externas

La interfaz de aprendizaje prepara una vista previa de colaboración desde una propuesta concreta. Solo selecciona el resumen del hallazgo, evidencia, hipótesis, alternativas, recomendación, riesgos, pruebas y títulos/estado/límites de hasta cinco lecciones por grupo. No incluye identificadores de proyecto o versión, rutas, código fuente, registros ni memoria completa. El contenido se presenta antes de cualquier envío y exige autorización expresa. La consulta preparada queda vinculada a su vista previa inmutable; editar la pregunta o el tipo de tarea invalida la vista previa y obliga a prepararla de nuevo. La pasarela sigue sin configurarse, por lo que el envío permanece bloqueado y no se transmiten datos.
