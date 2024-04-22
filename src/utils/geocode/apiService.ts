/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */

import { env } from '@/env.mjs';

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
interface LocationData {
  formattedAddress: string;
  latitude: number;
  longitude: number;
}

export const fetchNewCityData = async (
  newCity: string,
  NameCountry: string,
  geoname: boolean,
  inServer?: boolean
): Promise<LocationData> => {
  if (geoname) {
    try {
      const apiUrl = `${inServer ? env.NEXTAUTH_URL : ''}/api/fetchNewCityData?newCity=${encodeURIComponent(
        newCity
      )}&NameCountry=${encodeURIComponent(NameCountry)}`;
      const response = await fetch(apiUrl);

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
  } else {
    const data = {
      formattedAddress: `${newCity}, ${NameCountry}`,
      latitude: 0,
      longitude: 0
    } as LocationData;

    return data;
  }
};
