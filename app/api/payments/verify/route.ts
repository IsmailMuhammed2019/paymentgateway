import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { paystackVerify } from '@/lib/paystack';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const reference = url.searchParams.get('reference');
  if (!reference) return NextResponse.redirect(new URL('/payments/failed', 'https://payments.engracedsmile.com'));

  try {
    const payment = await prisma.payment.findUnique({ where: { reference }, include: { booking: true } });
    if (!payment) return NextResponse.redirect(new URL('/payments/failed', 'https://payments.engracedsmile.com'));

    const result = await paystackVerify(reference);
    if (result.status === 'success') {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'SUCCESS',
            gatewayResponse: result.gateway_response ?? 'success',
            paidAt: result.paid_at ? new Date(result.paid_at) : new Date(),
            rawGatewayPayload: result as any
          }
        }),
        prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'PAID' } }),
        prisma.trip.update({
          where: { id: payment.booking.tripId },
          data: { seatsAvailable: { decrement: payment.booking.seats } }
        })
      ]);
      return NextResponse.redirect(new URL(`/payments/success?reference=${encodeURIComponent(reference)}`, 'https://payments.engracedsmile.com'));
    }
  } catch (err) {
    // fallthrough to failed
  }

  try {
    const payment = await prisma.payment.findUnique({ where: { reference } });
    if (payment) {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
      await prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'CANCELLED' } });
    }
  } catch {}

  return NextResponse.redirect(new URL(`/payments/failed?reference=${encodeURIComponent(reference)}`, 'https://payments.engracedsmile.com'));
}
