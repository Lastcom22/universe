export function obtenerIDDeVimeo(url: string) {
    // Expresión regular para buscar el ID del video en la URL de Vimeo
    const regExp = /vimeo\.com\/(?:video\/)?(\d+)/;
  
    // Encuentra el ID del video en la URL
    const match = url.match(regExp);
  
    if (match && match[1]) {
      return `https://player.vimeo.com/video/${match[1] ?? ''}?h=83e1593579`;
    } else {
      return null; // No se encontró un ID de video válido
    }
  }
  