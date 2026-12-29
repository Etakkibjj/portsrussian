# PortMaster RU — Archive Library

Catálogo web estático para consultar los ports listados en el material exportado de **@PortMasterRU_ARCHIVE**.

## Qué incluye

- Buscador por título, nombre de archivo, género y palabras clave.
- Filtros por género y estado: archivo individual, candidato de pack o ambos.
- Orden alfabético y por tamaño.
- Fichas de cada juego con variantes, nombres originales de archivo y tamaños.
- Enlaces a la publicación concreta de Telegram para abrir cada ZIP/7Z/RAR.
- Enlace a la publicación del PNG original cuando el export muestra una miniatura.
- 66 candidatos que aparecen solo como referencias dentro de dos packs, separados de los ports con archivo individual.
- PWA instalable desde Edge/Chrome después de publicar en GitHub Pages; caché offline de la interfaz y los datos.

## Miniaturas

El archivo de texto de origen contiene los nombres y tamaños de los PNG del canal, pero no los bytes de esas imágenes. Por eso cada ficha tiene una portada local estilizada generada para el catálogo. El botón **PNG original** abre la publicación que contiene la miniatura original en Telegram cuando está disponible. No se presentan las portadas locales como arte oficial del juego.

## Descargas de Telegram

Los botones de descarga abren el mensaje de Telegram correspondiente al archivo, no un enlace HTTP permanente al binario. Telegram controla el acceso y la descarga desde su propia interfaz. En el mensaje, pulsá el archivo y elegí Descargar/Guardar.

## Usarlo en Windows sin instalar nada

1. Descomprimí el ZIP completo.
2. Hacé doble clic en `run_local.bat` o directamente en `index.html`.
3. No requiere Python, Node.js, base de datos ni conexión para navegar el catálogo. Para abrir enlaces de Telegram sí necesitás internet.

## Publicarlo en GitHub Pages

1. Creá un repositorio nuevo en GitHub.
2. Subí **todo el contenido** de esta carpeta (no solo el ZIP ni solo `index.html`).
3. Entrá en **Settings → Pages**.
4. En **Build and deployment**, seleccioná **Deploy from a branch**.
5. Elegí `main` y `/ (root)`, y guardá.
6. Abrí la URL que GitHub Pages muestra. En Edge/Chrome podés instalarla desde el icono de instalación de la barra de direcciones o desde el botón de la app.

## Actualizar el catálogo

- Editá `data/games.json` (fuente legible) y `data/games.js` (datos que usa el navegador).
- Las miniaturas locales están en `assets/covers/`.
- La interfaz está en `index.html`, `styles.css` y `app.js`.
- Después de modificar archivos, volvé a subirlos al repositorio.

## Sobre compatibilidad

La inclusión en el catálogo no confirma funcionamiento en RG35XX H/H700 ni en Windows. Verificá dependencias, arquitectura, RAM, versión del sistema y controles en cada port. Algunas publicaciones mencionan requisitos de RAM específicos; esas notas se conservan en la ficha.

## Fuente y alcance de esta versión

El catálogo se generó a partir del texto exportado que se adjuntó a la conversación y de la lista de títulos compartida antes. En esta captura se identificaron 304 archivos de descarga, 292 PNG de miniatura y 71 referencias de dos packs de prueba (41 entradas en el primer listado, aunque el título del post dice 40, y 30 en el segundo). Tras consolidar títulos repetidos, la app presenta los ports con archivo individual y los candidatos por separado.

Los enlaces de Telegram se alinearon con identificadores de mensajes comprobados en publicaciones del mismo canal. Si el administrador elimina o mueve publicaciones, Telegram puede dejar de ofrecer un archivo.
