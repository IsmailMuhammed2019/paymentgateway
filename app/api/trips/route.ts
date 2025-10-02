import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const trips = await prisma.trip.findMany({
      orderBy: { departureAt: 'asc' }
    });
    return NextResponse.json(trips);
  } catch (err: any) {
    console.error('TRIPS ERROR', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch trips' }, { status: 500 });
  }
}
