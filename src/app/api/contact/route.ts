import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';

import { BodyError, boundedJson } from '@/lib/bounded-body';
import { contactSchema } from '@/validations/contact.validation';

export async function POST(request: Request) {
  try {
    const parsed = contactSchema.safeParse(await boundedJson(request, 32 * 1024));
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a valid name, email, and message.' },
        { status: 400 }
      );
    }

    const { name, email, message } = parsed.data;
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey || /[\s\u0000-\u001f\u007f-\u009f]/u.test(apiKey)) {
      console.error('RESEND_API_KEY is not configured in environment variables.');
      return NextResponse.json(
        { error: 'Email service is not configured.' },
        { status: 500 }
      );
    }

    // Fetch recipient email from environment variables exclusively
    const recipientEmail = process.env.CONTACT_RECEIVER_EMAIL?.trim() || '';
    const senderEmail = process.env.CONTACT_FROM_EMAIL?.trim() || '';

    const senderAddress = /^(?:[^<>\u0000-\u001f\u007f-\u009f]+)\s*<([^<>]+)>$/u.exec(senderEmail)?.[1] ?? senderEmail;
    const mailbox = z.email();
    if (!mailbox.safeParse(recipientEmail).success || !mailbox.safeParse(senderAddress).success) {
      console.error('CONTACT_RECEIVER_EMAIL or CONTACT_FROM_EMAIL is not configured.');
      return NextResponse.json(
        { error: 'Email service is not configured.' },
        { status: 503 }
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
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, data: emailResponse.data },
      { status: 200 }
    );
  } catch (error: unknown) {
    if (error instanceof BodyError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Contact submission failed.');
    return NextResponse.json(
      { error: 'Unable to send your message. Please try again later.' },
      { status: 500 }
    );
  }
}
