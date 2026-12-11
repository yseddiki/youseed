import { store } from './api'

/**
 * The client's « account »: the key to their private page (/ma-demande?t=…), kept in this browser once a request is
 * sent or the page is opened from an e-mail. No password; on another device, « Retrouver mes demandes » sends the link
 * again by e-mail (POST /client/login). Read only in effects and handlers: pages are prerendered.
 */
const KEY = 'youseed.client'

export function rememberClient(token: string) {
  if (token) store.set(KEY, token)
}

export function recallClient(): string {
  return store.get(KEY) ?? ''
}

export function forgetClient() {
  store.set(KEY, null)
}
