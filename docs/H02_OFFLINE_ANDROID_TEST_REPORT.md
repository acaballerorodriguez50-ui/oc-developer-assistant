# H-02 — Apertura y funcionamiento sin conexión en Android

**Estado:** PASS (prueba manual del usuario)  
**Versión probada:** Raptor Engine v0.3.0  
**Caché del Service Worker:** `oc-dev-0.3.0-r57`  
**Entorno:** Samsung Galaxy A05, Android 10, Chrome 158  
**Fecha/hora del autodiagnóstico offline:** 2026-12-09T22:02:00.102Z  
**Rama de documentación:** `diagnostics-offline-startup`

## Objetivo

Comprobar si Raptor Engine puede abrir y mostrar sus proyectos cuando el dispositivo no dispone de conexión a internet, usando los recursos previamente almacenados por el Service Worker.

## Procedimiento informado

1. Se abrió la aplicación con conexión y se ejecutó «Comprobar caché offline».
2. La comprobación anterior informó que los 17 recursos de la caché r57 estaban presentes y podían leerse.
3. Se activó el modo avión / se dejó el dispositivo sin conexión a internet.
4. El usuario actualizó la página y consiguió abrir Raptor Engine sin conexión.
5. Con la conexión todavía ausente, ejecutó el autodiagnóstico.

## Evidencia observada

- La interfaz identificó el estado **«Sin conexión»**.
- El Service Worker apareció como activo.
- La caché activa fue identificada como `oc-dev-0.3.0-r57`, con 17 archivos.
- El autodiagnóstico terminó con **111 superadas, 0 fallidas, 0 avisos y 0 no comprobadas**.
- Se mostró la pantalla «Mis proyectos».
- El proyecto «óxido y Ceniza» apareció con 1 versión y 1 archivo en la última versión.
- La interfaz indicó que la copia estaba comprobada hasta la versión #1.
- El almacenamiento persistente seguía concedido.
- El autodiagnóstico indicó que los datos seguían tras cerrar y reabrir la base, con 16 versiones leídas y verificadas en la comprobación correspondiente.

## Resultado

**PASS — Apertura y uso básico de la interfaz sin conexión comprobados manualmente en el dispositivo indicado.**

La evidencia demuestra que, en esta ejecución, la aplicación pudo cargar su interfaz desde los recursos almacenados y acceder a los datos locales mientras el dispositivo estaba sin conexión.

## Límites de esta prueba

- No demuestra que todos los recursos almacenados coincidan byte por byte con los publicados en GitHub Pages; el autodiagnóstico no realiza esa comparación.
- No demuestra sincronización remota ni operaciones Git; esas funciones no están implementadas.
- No comprueba el comportamiento después de borrar los datos del navegador, eliminar el Service Worker o instalar la aplicación como PWA.
- No equivale a una prueba de apagado forzado del teléfono durante el arranque.
- El autodiagnóstico conserva «Falta comprobar una apertura en frío sin conexión» como comprobación pendiente en el aprendizaje. Esta prueba manual debe mantenerse como evidencia separada y no debe convertir automáticamente esa lección en verificada.

## Clasificación

- **H-02:** prueba manual satisfactoria.
- **Confianza:** alta para la apertura observada en este dispositivo, versión, origen y ejecución.
- **Alcance:** Android 10 / Chrome 158 / GitHub Pages / Raptor Engine v0.3.0.
- **No generalizar:** no se ha probado todavía en otros dispositivos, navegadores u orígenes.

## Decisión técnica

Conservar este informe en la rama aislada `diagnostics-offline-startup`. No modificar ni fusionar `main` como consecuencia de esta prueba.