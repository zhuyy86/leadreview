import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true });
const validateLead = ajv.compile({
  type: 'object',
  required: ['name', 'email', 'source'],
  additionalProperties: false,
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 100, pattern: '\\S' },
    email: { type: 'string', maxLength: 254, pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' },
    source: { enum: ['website', 'referral'] }
  }
});
const validateReceipt = ajv.compile({
  type: 'object',
  required: ['leadId', 'status'],
  additionalProperties: false,
  properties: {
    leadId: { type: 'string', minLength: 1 },
    status: { const: 'accepted' }
  }
});

const port = Number(process.env.PORT ?? 4317);
const page = await readFile(new URL('./index.html', import.meta.url));
const attempts = new Map();
const mockCrm = new Map();
const fixturesEnabled = process.env.INTAKE_QA_FIXTURES === '1';

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes <= 8192) chunks.push(chunk);
  }
  if (bytes > 8192) return { error: [413, 'body_too_large'] };
  try {
    return { value: JSON.parse(Buffer.concat(chunks).toString('utf8')) };
  } catch {
    return { error: [400, 'malformed_json'] };
  }
}

function sendToCrm(key, mode, attempt) {
  const pastReceipt = mockCrm.get(key);
  if (pastReceipt) return pastReceipt;
  if (mode === 'busy-once' && attempt === 1) return null;
  if (mode === 'bad-receipt') return { status: 'accepted' };

  const receipt = { leadId: randomUUID(), status: 'accepted' };
  mockCrm.set(key, receipt);
  return mode === 'commit-then-timeout' && attempt === 1 ? null : receipt;
}

async function handleIntake(request, response) {
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    return json(response, 415, { error: 'expected_application_json' });
  }
  const input = await readJson(request);
  if (input.error) return json(response, input.error[0], { error: input.error[1] });
  if (!validateLead(input.value)) {
    const fields = [...new Set(validateLead.errors.map(error =>
      error.params.missingProperty ?? error.params.additionalProperty ??
        error.instancePath.slice(1)
    ))];
    return json(response, 422, { error: 'invalid_lead', fields });
  }

  const key = request.headers['idempotency-key'];
  if (typeof key !== 'string' || !/^[A-Za-z0-9_-]{8,80}$/.test(key)) {
    return json(response, 400, { error: 'invalid_idempotency_key' });
  }
  const { name, email, source } = input.value;
  const fingerprint = JSON.stringify([name.trim(), email.trim().toLowerCase(), source]);
  let entry = attempts.get(key);
  if (entry && entry.fingerprint !== fingerprint) {
    return json(response, 409, { error: 'idempotency_conflict' });
  }
  if (entry?.receipt) return json(response, 200, entry.receipt);

  if (!entry) {
    entry = { fingerprint, count: 0, receipt: null };
    attempts.set(key, entry);
  }
  entry.count += 1;
  const mode = fixturesEnabled ? request.headers['x-demo-crm'] : undefined;
  const receipt = sendToCrm(key, mode, entry.count);
  if (!receipt) return json(response, 503, { error: 'crm_temporarily_unavailable' });
  if (!validateReceipt(receipt)) return json(response, 502, { error: 'crm_contract_mismatch' });

  entry.receipt = receipt;
  return json(response, 201, receipt);
}

const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (request.method === 'GET' && path === '/') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return response.end(page);
    }
    if (request.method === 'POST' && path === '/api/leads') {
      return await handleIntake(request, response);
    }
    if (fixturesEnabled && request.method === 'GET' && path === '/_test/crm') {
      return json(response, 200, { leadIds: [...mockCrm.values()].map(receipt => receipt.leadId) });
    }
    return json(response, 404, { error: 'not_found' });
  } catch (error) {
    console.error(error);
    if (!response.headersSent) json(response, 500, { error: 'unexpected_error' });
  }
});

server.listen(port, '127.0.0.1', () => console.log('Intake QA listening on http://127.0.0.1:' + port));
