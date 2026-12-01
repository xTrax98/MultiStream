# Monitor de directos

Web estática para ver canales de Twitch. Pega el enlace o el nombre y pulsa **Añadir canal** una vez por cada panel que quieras crear. **Quitar** cierra solo el panel elegido. La última fila queda centrada cuando está incompleta.

Para ver el mismo canal en varios paneles, usa **Abrir en Twitch**, pulsa **Compartir pestaña del canal** en una de las copias y elige la pestaña de Twitch. Todos los paneles de ese canal mostrarán la misma imagen. El audio se escucha desde la pestaña original. Puedes terminar la captura desde el navegador.

## Publicar en GitHub Pages desde el ZIP

1. Descomprime el ZIP y sube `index.html`, `monitor.css` y `monitor.js` juntos a la raíz del repositorio de GitHub.
2. En **Settings → Pages**, elige **Deploy from a branch**.
3. Selecciona la rama donde subiste los archivos (por ejemplo, `main`) y la carpeta **/(root)**. Pulsa **Save**.
4. Abre la dirección HTTPS que indica GitHub Pages. El reproductor utiliza ese dominio automáticamente.

Para probar el sitio en tu equipo antes de publicarlo, ejecuta `python -m http.server 8000` en la carpeta descomprimida y abre `http://localhost:8000`. Para reproducir un canal, pulsa el botón de reproducción del panel. En pantallas estrechas también puedes usar **Abrir en Twitch**.

[Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Reproductor de Twitch](https://dev.twitch.tv/docs/embed/video-and-clips/)
