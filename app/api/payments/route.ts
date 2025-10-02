import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        booking: {
          include: {
            trip: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(payments);
  } catch (err: any) {
    console.error('PAYMENTS ERROR', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch payments' }, { status: 500 });
  }
}
