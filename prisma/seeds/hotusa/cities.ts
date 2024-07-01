/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import citiesData from '../data/hotusa/actualizacion/city.json';

const prisma = new PrismaClient();

async function main() {
  const citiesFormat: Prisma.CitiesCreateManyInput[] = citiesData.map((c) => ({
   latitude: c.latitude,
   longitude: c.longitude,
   name: c.name,
   countryId: c.country_id.toString(),
   id: c.id.toString()
  }));

  const cities = await prisma.cities.createMany({
    data: citiesFormat
  });

  console.log('Data migration completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
