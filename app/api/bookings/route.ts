import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get('reference');

    let whereClause = {};
    if (reference) {
      whereClause = {
        payment: {
          reference: reference
        }
      };
    }

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      include: {
        trip: true,
        payment: true
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(bookings);
  } catch (err: any) {
    console.error('BOOKINGS ERROR', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch bookings' }, { status: 500 });
  }
}
