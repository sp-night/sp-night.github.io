/**
 * The contrast policy, published as data at /contrast.json.
 *
 * What the engine's audit measures and the floors it enforces, as `spn check
 * --json` prints them. The engine's daily drift check fetches this URL, so
 * without it that check can never pass.
 *
 * Served from src/data/contrast.json, the same file the site renders from.
 */
import type { APIRoute } from 'astro';
import contrast from '../data/contrast.json';

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(contrast, null, 2)}\n`, {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
