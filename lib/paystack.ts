import axios from 'axios';

const PAYSTACK_BASE = 'https://api.paystack.co';

function getSecret(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error('PAYSTACK_SECRET_KEY is not set');
  return key;
}

export async function paystackInitialize(data: {
  email: string;
  amountKobo: number;
  reference: string;
  callback_url: string;
  metadata?: Record<string, unknown>;
}): Promise<{ authorization_url: string; access_code: string; reference: string }>{
  const res = await axios.post(
    `${PAYSTACK_BASE}/transaction/initialize`,
    {
      email: data.email,
      amount: data.amountKobo,
      reference: data.reference,
      callback_url: data.callback_url,
      metadata: data.metadata ?? {}
    },
    { headers: { Authorization: `Bearer ${getSecret()}` } }
  );
  if (!res.data?.status) {
    throw new Error(res.data?.message || 'Failed to initialize transaction');
  }
  return res.data.data;
}

export async function paystackVerify(reference: string): Promise<any> {
  const res = await axios.get(`${PAYSTACK_BASE}/transaction/verify/${reference}`, {
    headers: { Authorization: `Bearer ${getSecret()}` }
  });
  if (!res.data?.status) {
    throw new Error(res.data?.message || 'Failed to verify transaction');
  }
  return res.data.data;
}

export function verifyPaystackSignature(rawBody: string, signature: string | undefined): boolean {
  const secret = getSecret();
  if (!signature) return false;
  const crypto = require('crypto');
  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  return hash === signature;
}
