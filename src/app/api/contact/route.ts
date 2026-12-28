import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';

import { BodyError, boundedJson } from '@/lib/bounded-body';
import { extractClientIp, createClientIdentifier } from '@/lib/client-ip';
import { contactSchema } from '@/validations/contact.validation';
import { reserveQuota, validateHmacSecret } from '@/services/rate-limiter.service';

export async function POST(request: Request) {
  try {
    // 1. Bounded body parse + Zod validation (before consuming quota)
    const parsed = contactSchema.safeParse(await boundedJson(request, 32 * 1024));
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a valid name, email, and message.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // 2. Validate HMAC secret (fail closed)
    let hmacSecret: string;
    try {
      hmacSecret = validateHmacSecret(process.env.RATE_LIMIT_HMAC_SECRET);
    } catch {
      console.error('Rate limiter configuration is unavailable.');
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please try again later.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // 3. Extract client IP and create pseudonymous identifier
    const clientIp = extractClientIp(request.headers);
    const clientKey = createClientIdentifier(clientIp, hmacSecret);

    // 4. Reserve quota (fail closed on DB error)
    let rateLimitResult;
    try {
      rateLimitResult = await reserveQuota(clientKey);
    } catch {
      console.error('Rate limiter database operation failed.');
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please try again later.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimitResult.retryAfterSeconds),
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    // 5. Validate email configuration
    const { name, email, message } = parsed.data;
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || /[\s\u0000-\u001f\u007f-\u009f]/u.test(apiKey)) {
      console.error('RESEND_API_KEY is not configured in environment variables.');
      return NextResponse.json(
        { error: 'Email service is not configured.' },
        { status: 500, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const recipientEmail = process.env.CONTACT_RECEIVER_EMAIL?.trim() || '';
    const senderEmail = process.env.CONTACT_FROM_EMAIL?.trim() || '';

    const senderAddress = /^(?:[^<>\u0000-\u001f\u007f-\u009f]+)\s*<([^<>]+)>$/u.exec(senderEmail)?.[1] ?? senderEmail;
    const mailbox = z.email();
    if (!mailbox.safeParse(recipientEmail).success || !mailbox.safeParse(senderAddress).success) {
      console.error('CONTACT_RECEIVER_EMAIL or CONTACT_FROM_EMAIL is not configured.');
      return NextResponse.json(
        { error: 'Email service is not configured.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const resend = new Resend(apiKey);

    // Escape inputs to prevent HTML injection in emails
    const sanitizeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const safeName = sanitizeHtml(name);
    const safeEmail = sanitizeHtml(email);
    const safeMessage = sanitizeHtml(message);

    const emailResponse = await resend.emails.send({
      from: senderEmail,
      to: [recipientEmail],
      replyTo: email,
      subject: `New Message from ${name} via Portfolio`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eaeaea; border-radius: 8px;">
          <h2 style="color: #4f46e5; margin-top: 0;">New Contact Message</h2>
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <hr style="border: none; border-top: 1px solid #eaeaea; margin: 20px 0;" />
          <h3 style="color: #111;">Message:</h3>
          <p style="white-space: pre-wrap; line-height: 1.6; background: #f9fafb; padding: 15px; border-radius: 6px;">${safeMessage}</p>
        </div>
      `,
    });

    if (emailResponse.error) {
      console.error('Contact email delivery failed.');
      return NextResponse.json(
        { error: 'Unable to send your message. Please try again later.' },
        { status: 500, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(
      { success: true, data: emailResponse.data },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: unknown) {
    if (error instanceof BodyError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    console.error('Contact submission failed.');
    return NextResponse.json(
      { error: 'Unable to send your message. Please try again later.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
