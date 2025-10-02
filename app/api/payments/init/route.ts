import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { paystackInitialize } from '@/lib/paystack';
import { randomUUID } from 'crypto';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tripId, seats, passengerName, passengerEmail, passengerPhone, customTrip } = body as {
      tripId: string;
      seats: number;
      passengerName: string;
      passengerEmail: string;
      passengerPhone: string;
      customTrip?: {
        origin: string;
        destination: string;
        departureAt: string;
        priceKobo: number;
      };
    };

    if (!seats || !passengerName || !passengerEmail || !passengerPhone) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    let trip;
    let amountKobo;

    if (customTrip) {
      // Handle custom trip
      amountKobo = customTrip.priceKobo * seats;
      
      // Create a temporary trip record for custom trips
      trip = await prisma.trip.create({
        data: {
          origin: customTrip.origin,
          destination: customTrip.destination,
          departureAt: new Date(customTrip.departureAt),
          priceKobo: customTrip.priceKobo,
          seatsTotal: 50, // Default for custom trips
          seatsAvailable: 50
        }
      });
    } else {
      // Handle predefined trip
      if (!tripId) return NextResponse.json({ error: 'Trip ID required' }, { status: 400 });
      
      trip = await prisma.trip.findUnique({ where: { id: tripId } });
      if (!trip) return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
      if (trip.seatsAvailable < seats) return NextResponse.json({ error: 'Insufficient seats' }, { status: 400 });
      
      amountKobo = trip.priceKobo * seats;
    }

    const reference = `TRP_${randomUUID()}`;

    const booking = await prisma.booking.create({
      data: {
        tripId: trip.id,
        passengerName,
        passengerEmail,
        passengerPhone,
        seats,
        amountKobo,
        status: 'PENDING',
        payment: {
          create: {
            reference,
            amountKobo,
            currency: 'NGN',
            status: 'INITIATED'
          }
        }
      },
      include: { payment: true }
    });

    const baseUrl = 'https://payments.engracedsmile.com';
    const callbackUrl = `${baseUrl}/api/payments/verify?reference=${encodeURIComponent(reference)}`;
    
    console.log('Environment APP_URL:', process.env.APP_URL);
    console.log('Base URL:', baseUrl);
    console.log('Callback URL:', callbackUrl);

    const initRes = await paystackInitialize({
      email: passengerEmail,
      amountKobo,
      reference,
      callback_url: callbackUrl,
      metadata: {
        bookingId: booking.id,
        tripId: booking.tripId,
        passengerName,
        passengerPhone,
        seats
      }
    });

    return NextResponse.json({ authorization_url: initRes.authorization_url, reference });
  } catch (err: any) {
    console.error('INIT ERROR', err);
    return NextResponse.json({ error: err.message || 'Init failed' }, { status: 500 });
  }
}
