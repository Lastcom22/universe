/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import paises from '../data/santalucia/paises.json';

const prisma = new PrismaClient();

async function main() {
  const countriesFormat: Prisma.CountriesCreateManyInput[] = paises.map((p) => ({
    ...p,
    id: p.id.toString()
  }));

  const createCountries = await prisma.countries.createMany({
    data: countriesFormat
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