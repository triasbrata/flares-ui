// Admin authentication against a Flares deployment.
//
// Flares has no user-level admin role: "admin" is whoever holds the
// deployment's SERVICE_ROLE_KEY (same model as self-hosted Supabase). Signing
// in therefore means proving the key is accepted by the deployment.
//
// Validation target: GET /auth/v1/settings — it sits behind the deployment's
// apikey gate, so a 200 proves the key is one of the project keys. The gate
// cannot yet distinguish SERVICE_ROLE_KEY from ANON_KEY; once Flares grows an
// admin surface (/auth/v1/admin/*), point this at an admin endpoint instead so
// only the service key passes.

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: 'invalid_key' | 'unreachable' }

export async function verifyServiceKey(
  url: string,
  key: string,
): Promise<VerifyResult> {
  let res: Response
  try {
    res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
    })
  } catch {
    // Network failure / bad origin — distinct from a rejected key so the login
    // screen can say "deployment unreachable" instead of "wrong key".
    return { ok: false, reason: 'unreachable' }
  }
  if (res.ok) return { ok: true }
  return { ok: false, reason: 'invalid_key' }
}
