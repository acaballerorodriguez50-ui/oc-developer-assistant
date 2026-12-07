# Raptor Engine v0.3.0 — Informe general de estado
Fecha de corte: 7 de diciembre de 2026
Rama de trabajo: work/v0.3.0-raptor-learning
Último commit probado por CI: 85945d50b03b7fb82cade0ca713f83daf0d0f98f
Caché del Service Worker: oc-dev-0.3.0-r44

## 1. Resumen sencillo
Raptor ya dejó de ser solo una idea o una pantalla inicial. Tiene una base funcional para crear proyectos, guardar versiones, recuperar versiones anteriores, hacer copias ZIP, analizar archivos y empezar a aprender de los problemas encontrados sin mezclar los datos privados de distintos proyectos.

Pero todavía no es una herramienta terminada ni debe llamarse completamente estable. La parte central de almacenamiento y versionado está bastante avanzada; lo que falta es demostrar que todo se comporta correctamente en el navegador real del teléfono, especialmente cuando hay dos pestañas, se pierde internet, se actualiza la base de datos o se restaura una copia.

La última tanda automatizada pasó: 48 pruebas de 48, incluyendo las nuevas pruebas del módulo de aprendizaje y del flujo de parches. Además, las nuevas pruebas descubrieron y permitieron corregir un error real en la validación de fechas. Es una buena señal del proceso de calidad, pero no demuestra por sí solo que todo el producto esté terminado.

## 2. Qué es Raptor ahora
Raptor es una aplicación web instalable (PWA) que guarda el trabajo localmente en el navegador. Su objetivo es ayudarte a desarrollar proyectos con más orden y seguridad, sin depender de una computadora ni conexión permanente.

No es todavía:
- una IA propia entrenada;
- un programador autónomo que recibe una idea y construye un juego entero;
- un compilador o motor que ejecuta cualquier proyecto;
- una conexión automática a DeepSeek, Claude o ChatGPT;
- una sincronización remota automática con GitHub.

El aprendizaje actual es una memoria técnica estructurada: registra experiencias, pruebas, fallos y soluciones; distingue lo probado de lo experimental y evita aplicar cambios sin autorización.

## 3. Qué hemos construido
### Organización y conservación
- Centro de proyectos para crear y abrir proyectos.
- Exploración de archivos.
- Versiones sucesivas que conservan el estado anterior.
- Comparación y restauración sin borrar la historia: volver atrás crea una nueva versión.
- Copias ZIP con manifiesto y comprobación de integridad.
- Importación y restauración con protección frente a una cabeza de proyecto que haya cambiado.

### Protección de cambios
- Control CAS: si una propuesta se preparó sobre una versión antigua, Raptor puede detectar que el proyecto cambió y rechazar el guardado.
- Preparación de cambios de texto con fragmento exacto, hash del archivo y revisión previa.
- No se guarda un cambio solo por prepararlo: necesita aceptación explícita.
- Se comprueba el contenido después de guardar.

### Análisis y aprendizaje
- Analizador local basado en reglas; sus resultados son sugerencias, no diagnósticos infalibles.
- Memoria local de lecciones y propuestas; ya registra automáticamente una observación offline experimental y una lección de depuración de fechas verificada por CI.
- Separación entre conocimiento de un proyecto y conocimiento reutilizable.
- Estados para distinguir lo experimental, verificado, fallido y sustituido.
- El conocimiento fallido se conserva como historial, no se presenta como solución vigente.
- Protección parcial para redactar credenciales comunes antes de guardar experiencias.
- Propuestas heurísticas que requieren revisión humana.
- Consulta técnica que se puede copiar para pedir una segunda opinión a DeepSeek o Claude; no hay comunicación automática.

## 4. Qué hicimos en la etapa más reciente
1. Añadimos pruebas para commits con cabeza obsoleta.
2. Añadimos pruebas para dos escrituras simultáneas basadas en la misma versión.
3. Probamos que los datos de aprendizaje y propuestas se mantienen separados por proyecto.
4. Añadimos pruebas del ciclo de parches: rechazar sin guardar, aceptar y verificar la versión nueva, y rechazar una propuesta obsoleta.
5. La suite encontró un error real en la expresión que valida las fechas de las pruebas del aprendizaje.
6. Corregimos ese error y ejecutamos de nuevo toda la suite.

**Resultado actual:** GitHub Actions terminó correctamente con 50 pruebas superadas, 0 fallidas. Informe:
https://github.com/acaballerorodriguez50-ui/oc-developer-assistant/actions/runs/47878743970

El primer intento de la tanda de parches falló precisamente porque encontró el error de fecha. No escondimos ese resultado: se corrigió el código y el segundo intento pasó. La corrección está en la rama de trabajo, no en main.

## 5. Qué sabemos de las pruebas en el teléfono
En una prueba anterior de Raptor v0.3.0 en Android:
- 94 comprobaciones superadas;
- 0 fallidas;
- 1 aviso;
- 0 sin comprobar.

El aviso era sobre bases de datos temporales que no se eliminaban automáticamente para evitar borrar datos que otra pestaña o prueba pudiera estar usando. No había que borrarlas manualmente.

También se comprobó que una sesión que ya estaba abierta seguía funcionando después de desconectar internet. Pero eso no demuestra que la aplicación pueda arrancar desde cero sin conexión. La apertura offline en frío sigue pendiente.

Importante: las 50 pruebas se ejecutaron en GitHub Actions con IndexedDB simulado para Node, no en el Galaxy A05. Dos de ellas prueban la migración v2→v3 en ese entorno simulado; no demuestran el comportamiento de bloqueo/versionchange entre pestañas reales. Hay que repetir las pruebas del teléfono sobre el código actual.

## 6. Qué falta para terminar v0.3.0
### Prioridad alta: demostrar que no se pierden datos
- Probar migración real de IndexedDB v2 a v3 conservando proyectos y versiones.
- Probar dos pestañas reales abiertas al mismo tiempo.
- Comprobar qué sucede si una pestaña intenta guardar después de que la otra haya guardado.
- Probar restauración e importación en el navegador real.

### Prioridad alta: funcionamiento real en Android
- Repetir autodiagnóstico con la versión actual.
- Probar botones, panel de aprendizaje, aceptar/rechazar cambios y estados de espera con los dedos.
- Probar apertura offline en frío, cerrando la aplicación y abriéndola con modo avión.
- Revisar rendimiento, memoria, espacio y estabilidad en el A05.

### Prioridad media: continuidad del aprendizaje
- Incluir las lecciones y propuestas en una exportación/backup portable, o definir una alternativa segura.
- Probar exportación, importación, restauración y compatibilidad de versiones.
- Seguir auditando redacción de credenciales y privacidad.
- Revisar que los registros de aprendizaje nunca se mezclen entre proyectos.

### Cierre de calidad
- Ejecutar regresión completa de proyectos, archivos, versiones, comparación, restauración, ZIP, análisis y aprendizaje.
- Corregir los problemas encontrados.
- Hacer una última revisión independiente con DeepSeek y, si conviene, Claude.
- Preparar un candidato de versión estable.
- Solo después, con autorización, decidir si se integra en la rama principal.

## 7. ¿Qué tan cerca estamos?
No sería honesto darte un porcentaje exacto: no existe todavía una lista de aceptación completa con todas las pruebas del dispositivo terminadas.

Mi valoración:
- **Base técnica:** avanzada para una primera versión; ya hay funciones reales y protecciones importantes.
- **Pruebas automatizadas:** buen avance; 48/48 superadas en el último CI.
- **Pruebas en teléfono del código actual:** incompletas.
- **Funcionamiento offline completo:** pendiente de demostrar en arranque en frío.
- **Portabilidad total de la memoria de aprendizaje:** pendiente.
- **Estabilidad final de v0.3.0:** todavía no demostrada.

En otras palabras: estamos más allá de la fase de prototipo, pero aún no en la recta final de publicación. La mayor parte del trabajo que queda no es añadir muchas funciones nuevas; es probar, cerrar huecos y evitar pérdida de datos. Es preferible terminar bien el núcleo antes de aumentar el tamaño de Raptor.

## 8. Hacia dónde nos dirigimos
1. Migración IndexedDB v2→v3.
2. Pruebas reales de dos pestañas y concurrencia.
3. Validación Android del flujo de parches y del aprendizaje.
4. Apertura offline en frío.
5. Backup/exportación de la memoria de aprendizaje.
6. Regresión completa y auditoría independiente.
7. Candidato estable v0.3.0 y, después de tu autorización, integración/publicación.

## 9. Qué no hemos hecho y no debemos dar por hecho
- Esta etapa de trabajo no modificó main ni fusionó la rama de aprendizaje.
- Al cierre, main apunta a 660ea1afa594852e6448e0791258eef914fca597. Su último commit añade únicamente el documento LESSON-004 (60 líneas); no contiene cambios de la aplicación de Raptor.
- No se ha publicado una versión final.
- No se ha demostrado apertura offline en frío.
- No se ha validado la coordinación de dos pestañas reales.
- No se ha probado toda la interfaz reciente en el A05.
- No hay IA integrada ni generación autónoma de proyectos.
- No se ha completado la exportación de la memoria de aprendizaje.

## 10. Conclusión
Raptor está avanzando: ya organiza y protege proyectos, conserva versiones, permite revisar cambios y está empezando a acumular conocimiento técnico de forma responsable. La prueba más reciente es alentadora porque alcanzó 48/48 y, además, encontró un defecto que corregimos.

El siguiente objetivo no es convertir Raptor en algo enorme. Es conseguir que v0.3.0 sea confiable en el teléfono real, que no pierda trabajo, que funcione cuando no hay internet y que pueda trasladar su memoria de forma segura. Cuando esas condiciones estén demostradas, podremos llamarla estable con fundamento.