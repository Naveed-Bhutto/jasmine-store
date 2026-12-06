import { Env } from '../../types';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const body: any = await request.json();
    const { email, amountPkr, planId, mobileNumber } = body;

    const storeId = env.EASYPAISA_STORE_ID || '102938';
    const hashKey = env.EASYPAISA_HASHKEY || 'SAMPLEEASYPAISAHASH';

    const orderId = `EP_${Date.now()}`;
    const amountStr = (amountPkr || 1499).toFixed(2);

    return new Response(JSON.stringify({
      gateway: 'EasyPaisa',
      status: 'initiated',
      orderId,
      amountPkr,
      planId,
      storeId,
      checkoutUrl: 'https://easypaisa.com.pk/ep/pay',
      message: 'EasyPaisa MA (Mobile Account) & OTC checkout request ready.',
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
