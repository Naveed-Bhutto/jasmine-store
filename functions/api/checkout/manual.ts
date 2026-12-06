import { Env } from '../../types';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return new Response(JSON.stringify({ error: 'Request must be multipart/form-data' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const formData = await request.formData();
    const fullName = (formData.get('fullName') as string || '').trim();
    const email = (formData.get('email') as string || '').trim().toLowerCase();
    const phone = (formData.get('phone') as string || '').trim();
    const planId = (formData.get('planId') as string || 'pro_monthly').trim();
    const amountPkr = parseFloat(formData.get('amountPkr') as string || '1499');
    const paymentMethod = (formData.get('paymentMethod') as string || 'raast').trim();
    const transactionId = (formData.get('transactionId') as string || '').trim();
    const receiptFile = formData.get('receipt') as File | null;

    if (!fullName || !email || !phone || !transactionId) {
      return new Response(JSON.stringify({ error: 'Missing required fields (Name, Email, Phone, TID)' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 1. Upload receipt image to Cloudflare R2
    let receiptUrl = '/uploads/sample_receipt.jpg';
    const receiptId = `rcpt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    if (receiptFile && env.R2_RECEIPTS) {
      const fileExt = receiptFile.name.split('.').pop() || 'jpg';
      const r2Key = `receipts/${receiptId}.${fileExt}`;
      const arrayBuffer = await receiptFile.arrayBuffer();

      await env.R2_RECEIPTS.put(r2Key, arrayBuffer, {
        httpMetadata: { contentType: receiptFile.type || 'image/jpeg' },
        customMetadata: {
          userEmail: email,
          transactionId: transactionId,
          amountPkr: amountPkr.toString(),
        },
      });

      receiptUrl = `/api/receipts/${r2Key}`;
    }

    // 2. Insert record into Cloudflare D1
    if (env.DB) {
      // Check duplicate TID
      const existing = await env.DB.prepare('SELECT id FROM payment_receipts WHERE transaction_id = ?').bind(transactionId).first();
      if (existing) {
        return new Response(JSON.stringify({ error: 'A submission with this Transaction ID (TID) already exists.' }), {
          status: 409,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      await env.DB.prepare(`
        INSERT INTO payment_receipts (
          id, user_id, user_email, user_name, user_phone, plan_id,
          amount_pkr, payment_method, transaction_id, receipt_url, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
      `).bind(
        receiptId,
        email, // temporary user_id reference
        email,
        fullName,
        phone,
        planId,
        amountPkr,
        paymentMethod,
        transactionId,
        receiptUrl
      ).run();

      // Ensure user record exists
      await env.DB.prepare(`
        INSERT OR IGNORE INTO users (id, email, password_hash, full_name, role, is_pro)
        VALUES (?, ?, 'pending_verification_placeholder', ?, 'user', 0)
      `).bind(email, email, fullName).run();
    }

    return new Response(JSON.stringify({
      success: true,
      message: 'Payment receipt submitted successfully. Status is pending manual verification.',
      receipt: {
        id: receiptId,
        email,
        transactionId,
        amountPkr,
        planId,
        status: 'pending',
        submittedAt: new Date().toISOString(),
      },
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
