// API Client for PayPulse AI Backend

function resolveBaseUrl() {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim();
  if (!raw) return '/api';
  const cleaned = raw.replace(/\/+$/, '');
  if (cleaned === '/api' || cleaned.endsWith('/api')) {
    return cleaned;
  }
  return `${cleaned}/api`;
}

const BASE_URL = resolveBaseUrl();

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) {
    throw new Error(
      `HTTP ${res.status} (${res.statusText || 'Empty Response'}) from ${res.url}. ` +
      `Ensure VITE_API_BASE_URL or Render /api/* rewrite points to your live backend.`
    );
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `HTTP ${res.status} returned non-JSON response from ${res.url}. ` +
      `Check that API requests are routed to the Node backend, not static HTML.`
    );
  }
  if (!res.ok && !data.error) {
    throw new Error(`HTTP ${res.status}: ${data.message || res.statusText}`);
  }
  return data;
}

export async function fetchDashboardMetrics() {
  const res = await fetch(`${BASE_URL}/dashboard/metrics`);
  return parseJsonSafe(res);
}

export async function createOrder(orderData, idempotencyKey) {
  const headers = { 'Content-Type': 'application/json' };
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }
  const res = await fetch(`${BASE_URL}/orders/create`, {
    method: 'POST',
    headers,
    body: JSON.stringify(orderData)
  });
  const data = await parseJsonSafe(res);
  return {
    ...data,
    cached: res.headers.get('X-Cache') === 'HIT',
    idempotencyKey: res.headers.get('X-Idempotency-Key')
  };
}

export async function simulatePayment(paymentData) {
  const res = await fetch(`${BASE_URL}/payments/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(paymentData)
  });
  return parseJsonSafe(res);
}

export async function fetchOrders() {
  const res = await fetch(`${BASE_URL}/orders`);
  return parseJsonSafe(res);
}

export async function fetchPayments() {
  const res = await fetch(`${BASE_URL}/payments`);
  return parseJsonSafe(res);
}

export async function fetchLedger() {
  const res = await fetch(`${BASE_URL}/ledger`);
  return parseJsonSafe(res);
}

export async function fetchWebhooks() {
  const res = await fetch(`${BASE_URL}/webhooks`);
  return parseJsonSafe(res);
}

export async function toggleChaosMode(params) {
  const res = await fetch(`${BASE_URL}/chaos/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return parseJsonSafe(res);
}

export async function runReconciliation(ledger_records, settlement_records) {
  const res = await fetch(`${BASE_URL}/reconcile/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ledger_records, settlement_records })
  });
  return parseJsonSafe(res);
}

export async function generateDisputePacket(disputeData) {
  const res = await fetch(`${BASE_URL}/disputes/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(disputeData)
  });
  return parseJsonSafe(res);
}

export async function generateDeclineRecovery(declineData) {
  const res = await fetch(`${BASE_URL}/decline-recovery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(declineData)
  });
  return parseJsonSafe(res);
}
