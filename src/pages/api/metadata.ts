/* eslint-disable import/no-anonymous-default-export */
import type { NextApiRequest, NextApiResponse } from "next";
import { serviceProvider } from "@/utils/serviceProvider";
import fs from "fs";
export default (req: NextApiRequest, res: NextApiResponse) => {
  try {
    const metadata = serviceProvider.create_metadata();
    res.setHeader("Content-Type", "application/xml");
    res.status(200).send(metadata);
    fs.writeFile('metadata.xml', metadata, (err) => {
        if (err) {
          console.error("Error writing metadata to file:", err);
          return res.status(500).send("Error writing metadata to file");
        }
        console.log("Metadata written to file successfully");

        // Enviar la metadata como respuesta
        res.setHeader('Content-Type', 'application/xml');
        return res.send(metadata);
      });
  } catch (error) {
    console.error("Error al generar la metadata del SP:", error);
    res.status(500).send("Error interno del servidor");
  }
};
