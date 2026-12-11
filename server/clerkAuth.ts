import crypto from 'crypto';

export const ADMIN_EMAIL = 'sujalaseed@gmail.com';

export const DEFAULT_CLERK_PUBLISHABLE_KEY =
  'pk_test_c2V0dGxpbmctY2FpbWFuLTUzMTUuY2xlcmsuYWNjb3VudHMuZGV2JA';

export function getClerkPublishableKey(): string {
  return (
    process.env.VITE_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY ||
    DEFAULT_CLERK_PUBLISHABLE_KEY
  ).trim();
}

function getClerkFrontendApiDomain(): string | null {
  const pk = getClerkPublishableKey();
  const stripped = pk.replace(/^pk_(test|live)_/, '');
  if (!stripped) return null;
  try {
    const decoded = Buffer.from(stripped, 'base64').toString('utf8').replace(/\$$/, '').trim();
    return decoded || null;
  } catch {
    return null;
  }
}

interface CachedJwks {
  keys: Array<Record<string, any>>;
  fetchedAt: number;
}

let jwksCache: CachedJwks | null = null;

async function fetchJwks(force = false): Promise<Array<Record<string, any>>> {
  if (!force && jwksCache && Date.now() - jwksCache.fetchedAt < 10 * 60 * 1000) {
    return jwksCache.keys;
  }
  const domain = getClerkFrontendApiDomain();
  if (!domain) return [];
  const res = await fetch(`https://${domain}/.well-known/jwks.json`);
  if (!res.ok) {
    throw new Error(`Failed to fetch Clerk JWKS (${res.status})`);
  }
  const data = (await res.json()) as { keys?: Array<Record<string, any>> };
  const keys = Array.isArray(data?.keys) ? data.keys : [];
  jwksCache = { keys, fetchedAt: Date.now() };
  return keys;
}

function decodeBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export interface VerifiedClerkToken {
  sub: string;
  email?: string;
}

export async function verifyClerkBearerToken(authHeader?: string): Promise<VerifiedClerkToken | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const header = JSON.parse(decodeBase64Url(parts[0]).toString('utf8'));
    const payload = JSON.parse(decodeBase64Url(parts[1]).toString('utf8'));
    const signature = decodeBase64Url(parts[2]);

    if (!payload?.sub) return null;
    if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now() - 5000) {
      return null;
    }

    let keys = await fetchJwks(false);
    let jwk = keys.find((k) => k.kid === header.kid) || keys[0];
    if (!jwk) {
      keys = await fetchJwks(true);
      jwk = keys.find((k) => k.kid === header.kid) || keys[0];
    }
    if (!jwk) return null;

    const publicKey = crypto.createPublicKey({ key: jwk as any, format: 'jwk' });
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();

    const valid = verifier.verify(publicKey, signature);
    if (!valid) return null;

    let verifiedEmail: string | undefined =
      typeof payload.email === 'string' ? payload.email.toLowerCase() : undefined;

    // If CLERK_SECRET_KEY is configured, resolve authoritative primary email from Clerk Backend API
    if (!verifiedEmail && process.env.CLERK_SECRET_KEY) {
      try {
        const userRes = await fetch(`https://api.clerk.com/v1/users/${encodeURIComponent(payload.sub)}`, {
          headers: {
            Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`
          }
        });
        if (userRes.ok) {
          const userData = (await userRes.json()) as {
            primary_email_address_id?: string;
            email_addresses?: Array<{ id: string; email_address: string }>;
          };
          const primary =
            userData.email_addresses?.find((e) => e.id === userData.primary_email_address_id) ||
            userData.email_addresses?.[0];
          if (primary?.email_address) {
            verifiedEmail = primary.email_address.toLowerCase();
          }
        }
      } catch {
        // Non-fatal; fallback to DB binding
      }
    }

    return {
      sub: String(payload.sub),
      email: verifiedEmail
    };
  } catch (err) {
    console.error('[Clerk Token Verification Error]:', err);
    return null;
  }
}
