/* eslint-disable import/no-anonymous-default-export */
import type { NextApiRequest, NextApiResponse } from 'next';
import { serviceProvider } from '@/utils/serviceProvider';
import { env } from '@/env.mjs';

export default (req: NextApiRequest, res: NextApiResponse) => {
  try {
    const metadata = serviceProvider.create_metadata();

    // Modificar la metadata para añadir la fecha de expiración
    const validUntilDate = new Date();
    validUntilDate.setFullYear(validUntilDate.getFullYear() + 2); // Añadir dos años a la fecha actual
    const validUntilString = validUntilDate.toISOString();

    // Reemplazar el atributo `validUntil` en la metadata
    const metadataWithValidUntil = metadata.replace(/validUntil="[^"]*"/, `validUntil="${validUntilString}"`);

    // Enviar la metadata como respuesta para descargar el archivo
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename=${env.NEXT_PUBLIC_CONFIG_CLIENT}-metadata.xml`);
    res.status(200).send(metadataWithValidUntil);
  } catch (error) {
    console.error('Error al generar la metadata del SP:', error);
    res.status(500).send('Error interno del servidor');
  }
};
