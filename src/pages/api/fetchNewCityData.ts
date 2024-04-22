/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import type { NextApiRequest, NextApiResponse } from 'next';
import { env } from '@/env.mjs';

interface LocationData {
  formattedAddress: string;
  latitude: number;
  longitude: number;
}

const fetchNewCityData = async (newCity: string, NameCountry: string): Promise<LocationData> => {
  try {
  
    const apiKey = env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
     const apiUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(newCity + ' ' + NameCountry)}&key=${apiKey}&language=es`;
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

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { newCity, NameCountry } = req.query;
    if (!newCity) {
      throw new Error('Parámetro "newCity" faltante.');
    }

    const result = await fetchNewCityData(newCity as string, NameCountry as string);
    res.status(200).json(result);
  } catch (error) {
    console.error('Error en la API fetchNewCityData:', error);
    res.status(500).json({ success: false, message: "error finding city" });
  }
}
