import { isSelfHosted } from './detect-self-hosted';

/**
 * Whether user-supplied URLs may point at private or internal addresses.
 *
 * Self-hosted installs allow it by default so they can reach a local LLM
 * server. An install that shares a network with other services can turn it off
 * with `ALLOW_PRIVATE_PROVIDER_URLS=false`. Cloud mode never allows it.
 */
export function allowPrivateDestinations(): boolean {
  if (!isSelfHosted()) return false;
  const value = process.env['ALLOW_PRIVATE_PROVIDER_URLS']?.trim().toLowerCase();
  return value !== 'false' && value !== '0';
}
