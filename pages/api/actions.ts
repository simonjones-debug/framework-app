import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyRequest } from '@contentful/node-apps-toolkit';

// Disable body parsing to get raw body for signature verification
export const config = {
  api: {
    bodyParser: false,
  },
};

async function getRawBody(req: NextApiRequest): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const rawBody = await getRawBody(req);
  const secret = process.env.CONTENTFUL_SIGNING_SECRET;

  if (!secret) {
    console.warn('CONTENTFUL_SIGNING_SECRET not set - skipping verification');
  } else {
    const isValid = verifyRequest(secret, {
      method: req.method,
      path: req.url || '/api/actions',
      headers: req.headers as Record<string, string>,
      body: rawBody,
    });

    if (!isValid) {
      return res.status(403).json({ message: 'Invalid signature' });
    }
  }

  const body = JSON.parse(rawBody);
  const { userInput } = body;

  return res.status(200).json({
    ok: true,
    message: `Updated title to: "${userInput}"`,
    newTitle: userInput,
  });
}
