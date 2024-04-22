/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
interface LocationData {
  translatedText: string;
  detectedLanguage?: string;
}

export const googleTranslations = async (text: string, targetLanguage?: string): Promise<LocationData> => {
    try {
      const apiUrl = '/api/googleTranslations';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, targetLanguage }),
      });
  
      if (response.ok) {
        const result = await response.json();
        return result;
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error en la solicitud de la API.');
      }
    } catch (error) {
      console.error('Error al obtener datos de geocodificación:', error);
      throw error;
    }
  };
