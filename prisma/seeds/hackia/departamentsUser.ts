/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import usersData from '../data/hackia/users.json';
import departaments from '../data/hackia/departamentes.json'

const prisma = new PrismaClient();

const users = usersData as any;

async function main() {

  const extrafieldValueFormatDepartament: Prisma.ValueExtraFieldCreateManyInput[] = users
    .filter((u) => u.department_id)
    .map((u) => ({
      userId: u.id.toString(),
      value: departaments.find((d)=> d.id === u.department_id)?.name,
      userExtraFieldId: 'clxticba50000jy09xtms56y0',
    }));

    const createValueExtraField = await prisma.valueExtraField.createMany({
      data: extrafieldValueFormatDepartament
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
