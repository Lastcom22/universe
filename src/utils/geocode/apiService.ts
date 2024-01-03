// apiService.ts
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
export const fetchNewCityData = async (newCity: string, NameCountry: string | null) => {
    try {
      const city = newCity || '';
      const country = NameCountry || '';
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
      const apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(city + ' ' + country)}&key=${apiKey}`;
  
      const response = await fetch(apiUrl);
      const data = await response.json();
  
      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        const formattedAddress = result.formatted_address;
        const location = result.geometry.location;
        const latitude = location.lat;
        const longitude = location.lng;
  
        return { formattedAddress, latitude, longitude };
      } else {
        throw new Error('No se encontraron resultados.');
      }
    } catch (error) {
      console.error('Error al obtener datos de geocodificación:', error);
      throw error;
    }
  };
  