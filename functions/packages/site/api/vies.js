/**
 * Does this VAT number exist? The format of a number says nothing about that:
 * anyone can type nine digits. VIES, the European Commission's gateway to the
 * national VAT registers, answers for the 27 countries. No key, no account.
 *
 * VIES is only as available as the country asked: a national register is often
 * down for a few minutes. So there are three answers, never two:
 * - `valid`   — the register knows the number (and gives the name it is under,
 *               except for Germany and Spain, which keep it);
 * - `invalid` — the register answered and does not know it;
 * - `unknown` — nobody answered in time. Never treated as a refusal.
 */
const BASE = 'https://ec.europa.eu/taxation_customs/vies/rest-api/ms'
const TIMEOUT_MS = 6000

/** `vat` is a normalised number: country prefix then digits/letters (« BE0123456789 », « EL123456789 »). */
async function checkVat(vat) {
  const parts = /^([A-Z]{2})([A-Z0-9]{2,14})$/.exec(String(vat || ''))
  if (!parts) return { state: 'unknown' }
  try {
    const res = await fetch(`${BASE}/${parts[1]}/vat/${parts[2]}`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!res.ok) return { state: 'unknown' }
    const data = await res.json()
    if (data.isValid === true) {
      const name = typeof data.name === 'string' && !/^-+$/.test(data.name.trim()) ? data.name.trim().slice(0, 160) : ''
      return { state: 'valid', name }
    }
    // Anything else than a plain « INVALID » (MS_UNAVAILABLE, TIMEOUT, MS_MAX_CONCURRENT_REQ…) means « ask again later ».
    return { state: data.userError === 'INVALID' ? 'invalid' : 'unknown' }
  } catch {
    return { state: 'unknown' }
  }
}

module.exports = { checkVat }
