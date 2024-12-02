/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { env } from '@/env.mjs';
import type { NextApiRequest, NextApiResponse } from 'next';

type targets = {
  text: string;
  targetLanguage?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const baseUrl = 'https://translation.googleapis.com/language/translate/v2';

  const { text, targetLanguage } = req.body as targets;

  // Detección de idioma
  const detectUrl = `${baseUrl}/detect?key=${apiKey}`;
  const detectResponse = await fetch(detectUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ q: text })
  });
  const detectData = await detectResponse.json();
  const detectedLanguage = detectData.data.detections[0][0].language as string;

  // Traducción si es necesario
  if (targetLanguage && detectedLanguage !== targetLanguage) {
    const translateUrl = `${baseUrl}?key=${apiKey}`;
    const translateResponse = await fetch(translateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ q: text, target: targetLanguage })
    });
    const translateData = await translateResponse.json();
    res.status(200).json({ translatedText: translateData.data.translations[0].translatedText });
  } else {
    res.status(200).json({ translatedText: text, detectedLanguage: detectedLanguage });
  }
}
