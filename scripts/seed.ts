import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create sample trips
  const trips = [
    {
      origin: 'Abuja',
      destination: 'Lagos',
      departureAt: new Date('2024-01-15T08:00:00Z'),
      priceKobo: 5000000, // 50,000 NGN in kobo
      seatsTotal: 50,
      seatsAvailable: 50,
    },
    {
      origin: 'Lagos',
      destination: 'Abuja',
      departureAt: new Date('2024-01-15T14:00:00Z'),
      priceKobo: 5000000,
      seatsTotal: 50,
      seatsAvailable: 50,
    },
    {
      origin: 'Abuja',
      destination: 'Kano',
      departureAt: new Date('2024-01-16T10:00:00Z'),
      priceKobo: 3500000, // 35,000 NGN in kobo
      seatsTotal: 40,
      seatsAvailable: 40,
    },
    {
      origin: 'Lagos',
      destination: 'Port Harcourt',
      departureAt: new Date('2024-01-16T12:00:00Z'),
      priceKobo: 4000000, // 40,000 NGN in kobo
      seatsTotal: 45,
      seatsAvailable: 45,
    },
  ];

  for (const trip of trips) {
    await prisma.trip.create({ data: trip });
    console.log(`Created trip: ${trip.origin} to ${trip.destination}`);
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
