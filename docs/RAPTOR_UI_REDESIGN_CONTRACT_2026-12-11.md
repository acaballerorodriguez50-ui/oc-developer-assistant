# Contrato de rediseño de interfaz y automatización — Raptor Engine

**Fecha:** 2026-12-11  
**Base de trabajo:** `main` en `e8348998bd54f8ad5435d70110ee390544029c04` (Raptor Engine v0.3.3).  
**Rama aislada:** `work/raptor-ui-redesign-2026-12-11`.  
**Estado:** decisiones de diseño registradas; implementación y validación pendientes.

Este documento conserva las decisiones expresadas y confirmadas por el usuario. Una propuesta del asistente no se convierte en requisito aprobado por aparecer aquí: los puntos no confirmados se identifican como pendientes.

## 1. Principios obligatorios

- La interfaz debe facilitar la creación, no convertirse en una carga.
- No añadir funciones por añadirlas; cada función debe resolver una necesidad real.
- Conservar los sistemas existentes que funcionan. No reconstruirlos sin una razón demostrada.
- Priorizar Android, legibilidad, controles táctiles, simplicidad, estabilidad, seguridad y funcionamiento sin conexión.
- La IA puede analizar y preparar propuestas; el núcleo controla integridad, persistencia y permisos.
- No ejecutar cambios destructivos ni aplicar reparaciones sin autorización explícita.
- No declarar una operación exitosa hasta verificar que realmente terminó.
- Toda automatización debe tener límites, registro de resultado y pruebas; si falla, debe informar sin ocultarlo.

## 2. Identidad visual aprobada

Nombre de dirección visual: **Depredador Tecnológico**.

Paleta elegida para la nueva línea visual:
- Obsidiana: fondo principal.
- Grafito: superficies y tarjetas.
- Rojo reactor: acciones primarias y alertas.
- Cian eléctrico: información, navegación técnica y foco.
- Blanco frío: texto principal.

La paleta debe usarse con moderación, no como iluminación decorativa constante. Los colores deben comunicar jerarquía y estado.

Iconografía:
- Una única familia de iconos lineales.
- Grosor de trazo, proporciones y estilo uniformes.
- No mezclar emojis con iconos de interfaz.
- Iconos claros y legibles en pantallas pequeñas.

## 3. Estructura de navegación

### Cabecera general
- Marca/nombre Raptor Engine.
- Botón de menú general `☰`.
- En el espacio de trabajo, mostrar el nombre del proyecto actual.

### Barra inferior general
- Dos destinos: **Inicio** y **Proyectos**.
- Configuración no ocupa un destino fijo en esta barra.
- La barra general debe mantenerse coherente entre secciones.

> Pendiente de concretar: contenido exacto de la pantalla Inicio. No duplicar Proyectos ni inventar una segunda pantalla de proyectos sin resolverlo.

### Pantalla «Mis proyectos»
Esta estructura fue proporcionada directamente por el usuario y debe respetarse:

- Cabecera «Raptor Engine» y menú general.
- Subtítulo «Mis proyectos».
- Título central «MIS PROYECTOS».
- Sección «ÚLTIMO PROYECTO TRABAJADO».
- Tarjetas de proyectos en galería horizontal desplazable.
- Tarjeta con nombre del proyecto, última actividad y botón «Abrir».
- Indicadores de posición de la galería.
- Botón «+ Crear proyecto» debajo de la galería.
- Barra inferior general con Inicio y Proyectos.

No convertir la galería en una lista vertical. No añadir instrucciones textuales como «Deslizar»; el gesto y los indicadores deben bastar.

### Espacio de trabajo del proyecto
- Mantener cabecera general y mostrar el nombre del proyecto.
- Reservar el área central para la operación activa.
- Acceso a programas/herramientas mediante un menú contextual inferior que se desplaza horizontalmente.
- Archivos y Analizar son accesos acordados.
- Las demás capacidades existentes deben seguir accesibles; su orden y agrupación se ajustarán sin eliminar funciones.
- El registro de actividad se genera automáticamente y no necesita un botón permanente.
- No mantener cuatro destinos de navegación como pantallas independientes; el área central cambia según la operación.

### Configuración
- Tiene identidad y composición visual propias; no copia el menú contextual del espacio de trabajo.
- Utiliza la familia de iconos lineales aprobada.
- Se accede desde el menú general, no desde la barra inferior.
- Las categorías propuestas para organizarla son Apariencia, Almacenamiento, Seguridad y Motor. El contenido exacto de cada categoría debe corresponder a capacidades reales; no presentar controles ficticios.

## 4. Automatización: criterio obligatorio

Automatizar las tareas repetitivas que sean seguras, verificables y útiles. Como mínimo, evaluar:

- Registro automático de operaciones relevantes y errores.
- Detección de cambios y estado del proyecto.
- Análisis estático y comprobaciones disponibles.
- Verificación de integridad de archivos, versiones y copias.
- Comparación de versiones.
- Comprobaciones posteriores a guardar o recuperar.
- Conciliación de operaciones interrumpidas.
- Preparación de informes claros con cobertura y limitaciones.

Separar siempre:
1. **Automático y de solo lectura:** puede ejecutarse sin pedir permiso cada vez.
2. **Automático con resultado verificable:** puede guardar metadatos de operación y resultado, siempre que no sobrescriba ni elimine datos.
3. **Requiere autorización:** aplicar reparaciones, modificar archivos, reemplazar versiones, eliminar proyectos/datos o realizar acciones irreversibles.

Una copia de seguridad puede prepararse automáticamente cuando exista una política clara, pero no debe afirmarse que está guardada fuera del navegador o descargada si no se verificó.

## 5. Salvaguardas de desarrollo

- Esta rama parte de la versión estable publicada; no modificar `main` durante el rediseño.
- No fusionar ni publicar esta rama sin revisión y autorización separadas.
- Antes de cambiar la interfaz, inventariar identificadores DOM, controladores, módulos, caché del Service Worker y pruebas que dependen de la navegación.
- Cada cambio de interfaz debe conservar el acceso a las funciones existentes.
- Añadir pruebas para navegación, accesibilidad básica, galería, menús y ausencia de desbordamiento horizontal.
- Ejecutar CI y revisar resultados. Las pruebas automatizadas no sustituyen la prueba real en Android.
- Incrementar la versión de caché del Service Worker cuando cambien recursos precargados.
- No realizar pruebas destructivas con proyectos reales.

## 6. Estado inicial observado en main

En la auditoría inicial del 2026-12-11:
- `main` está en v0.3.3 y el commit `e8348998bd54f8ad5435d70110ee390544029c04`.
- La interfaz actual tiene tres destinos inferiores: Proyectos, Trabajo y Herramientas.
- El espacio de trabajo usa cuatro pestañas superiores: Archivos, Análisis, Cambios e Historial.
- No existe todavía una pantalla general de Configuración con las categorías acordadas.
- La pantalla de proyectos muestra tarjetas en flujo vertical, no la galería horizontal solicitada.
- Ya existe un registro interno `V.log` en IndexedDB y se generan eventos para varias operaciones y errores; falta auditar su cobertura para determinar qué eventos relevantes aún no se registran.
- El Service Worker v0.3.3 usa la caché `oc-dev-0.3.3-r1` y una lista explícita de recursos precargados.

Estos hechos describen el código inspeccionado; no implican que cada función haya sido validada en el dispositivo.

## 7. Fuera de alcance sin nueva decisión

- Cambiar la arquitectura de almacenamiento o el esquema de IndexedDB.
- Reemplazar la bienvenida o su comportamiento.
- Eliminar capacidades actuales para simplificar visualmente.
- Añadir ejecución automática de código de proyectos.
- Fusionar, publicar o desplegar desde esta rama.
