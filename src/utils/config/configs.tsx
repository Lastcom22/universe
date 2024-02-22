/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {type EdgeConfig } from '@/types/edge_config';
import { useEffect, useState } from 'react';

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
 const fetchConfig = async (client: string) => {
  try {
   const apiUrl = '/api/edgeConfig';
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ client }),
    });
    if (response.ok) {
      const result = await response.json();
      return result;
    } else {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Error en la solicitud de la API.');
    }
  } catch (error) {
    console.log(error);
  }
};

export const SettingsEdge = (client: string) => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchConfig(client);
        setConfig(data);
      } catch (error) {
        console.error('Error en Edge:', error);
      }
    };

    fetchData();
  }, [client]);

  return config as EdgeConfig | null;
};
