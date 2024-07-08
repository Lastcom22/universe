/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import extrafieldsData from '../data/santalucia/extra-field-user.json';


const prisma = new PrismaClient();


const extrafieldFormat: Prisma.UserExtraFieldCreateManyInput[] = extrafieldsData.map((e) => ({
    id: e.id.toString(),
    position: e.position,
    options: e.raw_options,
    title: e.name,
    required: e.required,
    identification: e.canonical_name,
    type: 'AUTOCOMPLETE',
    placeholder: e.name,
    description: e.name
}));


async function main() {

  const createExtraFields = await prisma.userExtraField.createMany({
    data: extrafieldFormat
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
