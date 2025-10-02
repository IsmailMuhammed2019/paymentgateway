import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPaystackSignature } from '@/lib/paystack';

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = (req.headers.get('x-paystack-signature') || undefined) as string | undefined;
  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const evt = JSON.parse(rawBody);
  const data = evt.data;
  const reference: string | undefined = data?.reference;
  if (!reference) return NextResponse.json({ ok: true });

  if (evt.event === 'charge.success' && data.status === 'success') {
    const payment = await prisma.payment.findUnique({ where: { reference }, include: { booking: true } });
    if (payment) {
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'SUCCESS',
            gatewayResponse: data.gateway_response ?? 'success',
            paidAt: data.paid_at ? new Date(data.paid_at) : new Date(),
            rawGatewayPayload: data as any
          }
        }),
        prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'PAID' } }),
        prisma.trip.update({ where: { id: payment.booking.tripId }, data: { seatsAvailable: { decrement: payment.booking.seats } } })
      ]);
    }
  }

  return NextResponse.json({ ok: true });
}
