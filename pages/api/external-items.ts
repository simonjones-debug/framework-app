import type { NextApiRequest, NextApiResponse } from 'next';

// Same mock data as NER
const MOCK_ITEMS = [
  { id: 'item-1', name: 'First Item', description: 'Description one' },
  { id: 'item-2', name: 'Second Item', description: 'Description two' },
  { id: 'item-3', name: 'Third Item', description: 'Description three' },
];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const query = (req.query.q as string || '').toLowerCase();

  // Filter by query
  const items = MOCK_ITEMS.filter((item) =>
    item.name.toLowerCase().includes(query)
  );

  res.json({ items });
}

