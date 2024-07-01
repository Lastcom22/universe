/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, Prisma } from '@prisma/client';
import users from '../../data/hotusa/actualizacion/user.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Ajusta el tamaño del lote según sea necesario

async function main() {
  const extrafieldValueFormatSex: Prisma.ValueExtraFieldCreateManyInput[] = users
    .filter((u) => u.sex)
    .map((u) => ({
      userId: u.id.toString(),
      value: u.sex === 'F' ? 'Mujer' : u.sex === 'M' ? 'Hombre' : 'Otro',
      userExtraFieldId: 'clxchkgz50000lc0c2s3wgckj',
    }));

  const extrafieldValueFormatComple: Prisma.ValueExtraFieldCreateManyInput[] = users
    .filter((u) => u.birthdate)
    .map((u) => ({
      userId: u.id.toString(),
      value: u.birthdate,
      userExtraFieldId: 'clxchr7ts0000lg0czy6p8ndq',
    }));

  const extrafieldValueFormatCode: Prisma.ValueExtraFieldCreateManyInput[] = users
    .filter((u) => u.zip_code_id)
    .map((u) => ({
      userId: u.id.toString(),
      value: u.zip_code_id.toString(),
      userExtraFieldId: 'clxchrz0x0001lg0ck1dd5uzi',
    }));

  const allExtraFields = [
    ...extrafieldValueFormatSex,
    ...extrafieldValueFormatComple,
    ...extrafieldValueFormatCode,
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
