export function obtenerIDDeYouTube(url: string) {
    // Expresión regular para buscar el ID del video en la URL
    const regExp = /(?:\?v=|\/embed\/|\/watch\?v=|\/)([a-zA-Z0-9_-]{11})/;
  
    // Encuentra el ID del video en la URL
    const match = url.match(regExp);
  
    if (match && match[1]) {
      return match[1];
    } else {
      return null; // No se encontró un ID de video válido
    }
  }
  