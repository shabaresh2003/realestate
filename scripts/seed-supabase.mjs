import { readFileSync } from 'fs';
import { resolve } from 'path';

// Load .env.local if present
try {
  const envText = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8');
  for (const line of envText.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
} catch {}

import { seedDemoToSupabase } from '../src/lib/supabase.js';

seedDemoToSupabase()
  .then((res) => {
    console.log('Seed result:', res);
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
