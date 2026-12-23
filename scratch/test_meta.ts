import 'dotenv/config';
import { URL } from 'url';

const dbUrl = process.env.DATABASE_URL || '';
const directUrl = process.env.DIRECT_URL || '';

function parseUrlMeta(rawUrl: string, name: string) {
  if (!rawUrl) {
    console.log(`${name}: NOT_SET`);
    return;
  }
  try {
    const parsed = new URL(rawUrl);
    console.log(`--- ${name} Metadata ---`);
    console.log(`Protocol: ${parsed.protocol}`);
    console.log(`Host: ${parsed.hostname}`);
    console.log(`Port: ${parsed.port || 'default'}`);
    console.log(`Database: ${parsed.pathname.replace('/', '')}`);
    console.log(`Username starts with 'postgres.': ${parsed.username.startsWith('postgres.')}`);
    console.log(`SSL Mode: ${parsed.searchParams.get('sslmode') || 'none/default'}`);
    console.log(`PgBouncer / Pooler param: ${parsed.searchParams.get('pgbouncer') || 'none'}`);
  } catch (e) {
    console.log(`${name}: PARSE_ERROR`);
  }
}

parseUrlMeta(dbUrl, 'DATABASE_URL');
parseUrlMeta(directUrl, 'DIRECT_URL');
