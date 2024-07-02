/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import extrafieldsData from '../data/hackia/ideaExtraField.json';


const prisma = new PrismaClient();


const extrafieldFormat: Prisma.UserExtraFieldCreateManyInput[] = extrafieldsData.map((e) => ({
    id: e.id.toString(),
    position: 0,
    options: e.default_value,
    title: e.title,
    updatedAt: new Date(e.updated_at),
    createdAt: new Date(e.created_at),
    required: true,
    identification: e.field_type,
    type: e.field_type === 'select_type' ? 'AUTOCOMPLETE': 'STRING',
    placeholder: e.placeholder,
    description: e.title
}));


async function main() {

  const createExtraFields = await prisma.ideaExtraField.createMany({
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
