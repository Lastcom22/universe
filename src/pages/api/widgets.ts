import type { NextApiRequest, NextApiResponse } from 'next';

export const config = {
  runtime: 'edge'
};
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).send({ message: 'Only POST requests allowed' });
    return;
  }

  const widgetsEntries = {
    '/': [{ type: 'slideVideo', title: { es: 'Bienvenido a #Innova', en: 'Welcome to #Innova' } }]
  };

  return new Response(JSON.stringify(widgetsEntries), {
    status: 200,
    headers: {
      'content-type': 'application/json'
    }
  });
}
