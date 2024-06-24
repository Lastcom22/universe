/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import departaments from './seeds/data/hackia/departamentes.json'

const prisma = new PrismaClient();

async function main() {

  const departamentNames = departaments.map(departament => departament.name).join(', ');

  const createOptionsExtraFieldDepartament = await prisma.userExtraField.update({
    where: {
      id: 'clxticba50000jy09xtms56y0',
    },
    data: {
      options: departamentNames
    }
  })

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
