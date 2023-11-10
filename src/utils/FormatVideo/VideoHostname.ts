import { obtenerIDDeVimeo } from "./vimeoFormat";
import { obtenerIDDeYouTube } from "./youtubeFormat";

export function obtenerPlataformaDeVideo(url: string) {
    const regExpYouTube = /youtube\.com/i;
    const regExpVimeo = /vimeo\.com/i;
  
    if (regExpYouTube.test(url)) {
      return obtenerIDDeYouTube(url);
    } else if (regExpVimeo.test(url)) {
      return obtenerIDDeVimeo(url);
    } else {
      return null; // No se pudo determinar la plataforma
    }
  }
  