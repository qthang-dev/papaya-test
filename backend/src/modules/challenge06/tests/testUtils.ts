import { readFileSync } from 'node:fs';

export function readJsonFixture<T>(fixtureUrl: URL): T {
  return JSON.parse(readFileSync(fixtureUrl, 'utf-8')) as T;
}