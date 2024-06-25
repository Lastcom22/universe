/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import users from '../data/hackia/users.json';
import zip_codes from '../data/hackia/zip_code.json'

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Ajusta el tamaño del lote según sea necesario

async function main() {
  const extrafieldValueFormatSap_id: Prisma.ValueExtraFieldCreateManyInput[] = users
    .filter((u) => u.sap_id)
    .map((u) => ({
      userId: u.id.toString(),
      value: u.sap_id,
      userExtraFieldId: 'clxtivziy0000jk09ccbjo78z',
    }));

  const extrafieldValueFormatZip_code_id: Prisma.ValueExtraFieldCreateManyInput[] = users
    .filter((u) => u.zip_code_id)
    .map((u) => ({
      userId: u.id.toString(),
      value: zip_codes.find((c)=> c.id === u.zip_code_id)?.code ?? null,
      userExtraFieldId: 'clxuh3dlk0000mc09ipun14wm',
    }));

  const allExtraFields = [
    ...extrafieldValueFormatSap_id,
    ...extrafieldValueFormatZip_code_id
  ];

  for (let i = 0; i < allExtraFields.length; i += BATCH_SIZE) {
    const batch = allExtraFields.slice(i, i + BATCH_SIZE);

    await prisma.valueExtraField.createMany({
      data: batch,
      skipDuplicates: true,
    });

    console.log(`Processed batch ${i / BATCH_SIZE + 1}`);
  }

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
