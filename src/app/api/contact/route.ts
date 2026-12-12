import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { ContactSubmission } from '@/models/ContactSubmission';
import { requireAuth, jsonSuccess, jsonError } from '@/lib/apiHelpers';
import { contactSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { stripAllHtml } from '@/lib/sanitize';
import { sendEmail } from '@/lib/mailer';

export async function GET(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'subscribers:manage');
  if (error || !ctx) return error!;

  try {
    const submissions = await ContactSubmission.find().sort({ createdAt: -1 }).lean();
    return jsonSuccess({ submissions });
  } catch (err) {
    console.error('[GET Contact Error]', err);
    return jsonError('Failed to load contact submissions', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError('Too many contact submissions. Please try again later.', 429);
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError('Please check your form fields', 400, parsed.error.flatten());
    }

    const data = parsed.data;
    await connectDB();

    const submission = await ContactSubmission.create({
      name: stripAllHtml(data.name),
      email: data.email.toLowerCase(),
      phone: stripAllHtml(data.phone || ''),
      subject: stripAllHtml(data.subject),
      message: stripAllHtml(data.message),
      ipAddress: ip,
      status: 'new',
    });

    await sendEmail({
      to: 'amarvardanmagazine@gmail.com',
      subject: `[Contact Form] ${submission.subject}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${submission.name}</p>
        <p><strong>Email:</strong> ${submission.email}</p>
        <p><strong>Phone:</strong> ${submission.phone || 'N/A'}</p>
        <p><strong>Subject:</strong> ${submission.subject}</p>
        <p><strong>Message:</strong></p>
        <p>${submission.message.replace(/\n/g, '<br/>')}</p>
      `,
    }).catch(() => {});

    return jsonSuccess(
      { message: 'Thank you for contacting Amar Vardan Magazine. Our desk will respond shortly.' },
      201
    );
  } catch (err) {
    console.error('[POST Contact Error]', err);
    return jsonError('Failed to submit contact form', 500);
  }
}

export async function PATCH(request: NextRequest) {
  const { ctx, error } = await requireAuth(request, 'subscribers:manage');
  if (error || !ctx) return error!;

  try {
    const body = await request.json();
    const { id, status } = body;
    if (!mongoose.Types.ObjectId.isValid(id)) return jsonError('Invalid ID', 400);
    if (!['new', 'read', 'replied', 'archived'].includes(status)) {
      return jsonError('Invalid status', 400);
    }

    const updated = await ContactSubmission.findByIdAndUpdate(id, { status }, { new: true });
    return jsonSuccess({ submission: updated });
  } catch (err) {
    console.error('[PATCH Contact Error]', err);
    return jsonError('Failed to update status', 500);
  }
}
