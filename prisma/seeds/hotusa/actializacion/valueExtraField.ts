/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import valueExtrafieldsData from '../../data/hotusa/actualizacion/valueExtraFieldUser.json';


const prisma = new PrismaClient();


const extrafieldValueFormat: Prisma.ValueExtraFieldCreateManyInput [] = valueExtrafieldsData.map((v) => ({
    userId: v.user_id.toString(),
    value: v.raw_value,
    userExtraFieldId: v.extra_field_id.toString()
}));


async function main() {

  const createExtraFields = await prisma.valueExtraField.createMany({
    data: extrafieldValueFormat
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
