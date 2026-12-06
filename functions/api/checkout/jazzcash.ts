import { Env } from '../../types';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const body: any = await request.json();
    const { email, fullName, amountPkr, planId, mobileNumber } = body;

    const merchantId = env.JAZZCASH_MERCHANT_ID || 'MC12345';
    const password = env.JAZZCASH_PASSWORD || 'samplepass';
    const salt = env.JAZZCASH_SALT || 'samplesalt123';

    const txnRefNo = `T${Date.now()}`;
    const amountInPaisa = (Math.round((amountPkr || 1499) * 100)).toString();

    const now = new Date();
    const txnDateTime = now.toISOString().replace(/[-:T]/g, '').slice(0, 14);

    // Sorted parameters for JazzCash SecureHash
    const rawParams = [
      salt,
      amountInPaisa,
      'BillRef_' + txnRefNo,
      'Jasmine Store Pro SaaS Plan',
      merchantId,
      password,
      txnDateTime,
      txnRefNo,
    ].join('&');

    // SHA-256 hash
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(rawParams));
    const secureHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();

    return new Response(JSON.stringify({
      gateway: 'JazzCash',
      status: 'initiated',
      txnRefNo,
      amountPkr,
      planId,
      merchantId,
      secureHash,
      postUrl: 'https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform',
      message: 'JazzCash Mobile Wallet / Direct Pay payload initialized.',
      testCredentialsHint: 'Sandbox Merchant ID: ' + merchantId,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
