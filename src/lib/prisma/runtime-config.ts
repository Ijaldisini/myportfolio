import { X509Certificate } from 'node:crypto';
import { isIP } from 'node:net';
import { createSecureContext } from 'node:tls';

function parseDatabaseUrl(value: string | undefined) {
  try {
    if (!value || !/^postgres(?:ql)?:\/\//.test(value) || /[\s\\#\u0000-\u001f]/u.test(value)) throw new Error();
    decodeURIComponent(value);
    const url = new URL(value);
    const host = url.hostname === '[::1]' ? '::1' : url.hostname;
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i.test(host) && host !== '::1') throw new Error();

    // pg merges URL query fields over explicit client options. Pass only approved fields.
    const params = [...url.searchParams.keys()];
    if (params.length > 1 || params.some((key) => key !== 'application_name')) throw new Error();
    const user = decodeURIComponent(url.username);
    const password = decodeURIComponent(url.password);
    const database = decodeURIComponent(url.pathname.slice(1));
    if ([user, password, database].some((part) => !part || part.includes('\0'))) throw new Error();
    return {
      host,
      port: url.port ? Number(url.port) : 5432,
      user,
      password,
      database,
      application_name: url.searchParams.get('application_name') ?? undefined,
    };
  } catch {
    throw new Error('Missing or invalid DATABASE_URL');
  }
}

function trustedCa(value: string | undefined) {
  try {
    const ca = value?.replaceAll('\\n', '\n').replaceAll('\r\n', '\n').trim();
    if (!ca || !/^-----BEGIN CERTIFICATE-----\n[A-Za-z0-9+/=\n]+\n-----END CERTIFICATE-----$/.test(ca)) throw new Error();
    const cert = new X509Certificate(ca);
    const now = Date.now();
    if (!cert.ca || !(Date.parse(cert.validFrom) <= now && now <= Date.parse(cert.validTo))) throw new Error();
    createSecureContext({ ca });
    return ca;
  } catch {
    throw new Error('Missing or invalid DATABASE_CA_CERT');
  }
}

export function runtimeDatabaseConfig(env: NodeJS.ProcessEnv) {
  const config = parseDatabaseUrl(env.DATABASE_URL);
  const fixture = (env.NODE_ENV === 'test' || env.NODE_ENV === 'development') &&
    env.DATABASE_ALLOW_PLAINTEXT_LOOPBACK === '1' &&
    (config.host === '127.0.0.1' || config.host === '::1') && env.DATABASE_CA_CERT === undefined;
  const ssl = fixture ? false : { ca: trustedCa(env.DATABASE_CA_CERT), rejectUnauthorized: true };
  if (ssl && isIP(config.host)) throw new Error('Missing or invalid DATABASE_URL');

  return {
    ...config,
    ssl,
    sslnegotiation: 'postgres' as const,
    max: 1,
    connectionTimeoutMillis: 2000,
    idleTimeoutMillis: 10000,
  };
}
