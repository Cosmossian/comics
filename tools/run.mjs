// Locks or unlocks the private run. The key and the readable copy never go in this repo.
//   node tools/run.mjs lock   KEYFILE run.json     writes run.txt
//   node tools/run.mjs unlock KEYFILE run.json     writes run.json from run.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
const [, , how, keyFile, file] = process.argv, locked = new URL('../run.txt', import.meta.url);
const key = Buffer.from(readFileSync(keyFile, 'utf8').trim(), 'base64url');
if (how === 'lock') {
  const text = JSON.stringify(JSON.parse(readFileSync(file, 'utf8')));
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv);
  writeFileSync(locked, Buffer.concat([iv, c.update(text, 'utf8'), c.final(), c.getAuthTag()]).toString('base64'));
} else if (how === 'unlock') {
  const b = Buffer.from(readFileSync(locked, 'utf8'), 'base64'), d = createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
  d.setAuthTag(b.subarray(-16));
  writeFileSync(file, JSON.stringify(JSON.parse(Buffer.concat([d.update(b.subarray(12, -16)), d.final()]).toString('utf8')), null, 1));
} else throw new Error('Use lock or unlock');
