/* eslint-disable import/no-anonymous-default-export */
import type { NextApiRequest, NextApiResponse } from 'next';
import { serviceProvider } from '@/utils/serviceProvider';
import fs from 'fs';

export default (req: NextApiRequest, res: NextApiResponse) => {
  try {
    const metadata = serviceProvider.create_metadata();

    // Modificar la metadata para añadir la fecha de expiración
    const validUntilDate = new Date();
    
    validUntilDate.setFullYear(validUntilDate.getFullYear() + 1); // Añadir un año a la fecha actual
    const validUntilString = validUntilDate.toISOString();

    const metadataWithValidUntil = metadata.replace(
      /validUntil="[^"]*"/,
      `validUntil="${validUntilString}"`
    );

    // Escribir la metadata en un archivo
    fs.writeFile('metadata.xml', metadataWithValidUntil, (err) => {
      if (err) {
        console.error('Error writing metadata to file:', err);
        return res.status(500).send('Error writing metadata to file');
      }
      console.log('Metadata written to file successfully');
    });

    // Enviar la metadata como respuesta
    res.setHeader('Content-Type', 'application/xml');
    res.status(200).send(metadataWithValidUntil);
  } catch (error) {
    console.error('Error al generar la metadata del SP:', error);
    res.status(500).send('Error interno del servidor');
  }
};
