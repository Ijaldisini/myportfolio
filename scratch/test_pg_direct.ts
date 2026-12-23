import { config } from 'dotenv';
config();
import pkg from 'pg';
const { Client } = pkg;

async function run() {
  const dbUrl = process.env.DATABASE_URL;
  const directUrl = process.env.DIRECT_URL;

  console.log('Testing DIRECT_URL connection...');
  try {
    const client = new Client({ connectionString: directUrl, connectionTimeoutMillis: 5000 });
    await client.connect();
    const res = await client.query('SELECT NOW()');
    console.log('DIRECT_URL SUCCESS:', res.rows[0]);
    await client.end();
  } catch (err: any) {
    console.log('DIRECT_URL FAIL:', err.message);
  }

  console.log('Testing DATABASE_URL connection...');
  try {
    const client = new Client({ connectionString: dbUrl, connectionTimeoutMillis: 5000 });
    await client.connect();
    const res = await client.query('SELECT NOW()');
    console.log('DATABASE_URL SUCCESS:', res.rows[0]);
    await client.end();
  } catch (err: any) {
    console.log('DATABASE_URL FAIL:', err.message);
  }
}

run();
