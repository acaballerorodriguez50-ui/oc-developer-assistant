# O&C Developer Assistant v0.3.0 — Plan del centro de proyectos

## Objetivo
Convertir la pantalla inicial en un centro de proyectos claro y sencillo, válido para videojuegos actuales y futuros, sin alterar la versión estable publicada v0.2.1.

## Reglas que no se negocian
- Mantener intacta la rama `main` (v0.2.1 publicada y validada en el Samsung del usuario).
- Trabajar en esta rama de desarrollo hasta completar pruebas y aprobación.
- No cambiar ni borrar el formato de IndexedDB ni los datos existentes.
- Mantener cada proyecto aislado por su identificador `pid`.
- No añadir funciones que no resuelvan una necesidad real.
- Interfaz en español sencillo, móvil primero, botones descriptivos y confirmación antes de acciones destructivas.
- No asumir un motor de videojuegos; admitir proyectos HTML y preparar extensibilidad para otros motores.
- No incluir Git, sincronización remota ni IA en esta entrega: no están implementados en v0.2.1.

## Lo que existe en v0.2.1
- Crear proyectos mediante `V.newProject(name)`.
- Listar proyectos con `V.projects()`.
- Seleccionar un proyecto desde un desplegable.
- Añadir archivos sueltos y guardar versiones.
- Importar/verificar copias ZIP, restaurar versiones, comparar versiones y autodiagnóstico.
- Persistencia local con IndexedDB y protección del almacenamiento.
- Sin explorador de archivos independiente, panel de proyecto ni vista previa integrada.

## Alcance propuesto para v0.3.0 — primera entrega
1. **Inicio / Mis proyectos:** sustituir la dependencia del desplegable como navegación principal por una lista de tarjetas sencillas.
2. **Crear proyecto:** nombre claro, validación de nombre vacío y confirmación visual de creación; reutilizar la función existente.
3. **Abrir proyecto:** seleccionar una tarjeta y entrar en su espacio de trabajo sin mezclar datos.
4. **Resumen del proyecto:** mostrar nombre, número de versiones y fecha de última actividad cuando haya datos disponibles. No inventar metadatos.
5. **Acciones seguras:** no implementar borrar proyecto en esta entrega. Mantener protección, copias y restauración actuales.
6. **Compatibilidad móvil:** botones grandes, texto legible, diseño adaptable al Galaxy A05 y lenguaje no técnico.

## Fuera de alcance por ahora
- Editor de código completo.
- Vista previa/ejecución de HTML.
- Git y sincronización con GitHub.
- Integración con modelos de IA.
- Soporte específico de motores.
Estas funciones se evaluarán después de tener el centro de proyectos estable.

## Criterios de aceptación
- Los proyectos existentes de v0.2.1 siguen apareciendo después de actualizar.
- Se pueden crear y abrir varios proyectos sin cruzar archivos ni versiones.
- Cada proyecto muestra un resumen correcto o un estado vacío comprensible.
- Añadir/guardar archivos, restaurar, comparar, ZIP y autodiagnóstico siguen funcionando.
- Ningún dato se borra durante la actualización.
- Toda la interfaz nueva está en español sencillo y es usable desde móvil.
- Probar en navegador de escritorio y en el Samsung real antes de publicar.

## Secuencia de trabajo
1. Diseñar la pantalla y los textos de la interfaz.
2. Implementar el centro de proyectos en esta rama.
3. Revisar seguridad, aislamiento y compatibilidad con la base existente.
4. Ejecutar autodiagnóstico y pruebas de regresión.
5. Preparar ZIP plano para Android y revisar la actualización en GitHub Pages.
6. Publicar solo tras aprobación explícita del usuario y validación en el teléfono.

## Estado
Plan inicial. No se ha modificado la versión publicada ni el código de producción.
