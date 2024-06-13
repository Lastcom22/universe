/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import userToKarma from '../data/hotusa/user_karma.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100; // Ajusta el tamaño del lote según sea necesario

const karmaInV2 = ['39', '41', '42', '43', '48', '49', '50', '56', '57', '58', '72', '73', '76', '80', '83'];

async function main() {
  const userToKarmaData: Prisma.UserToKarmaCreateManyInput[] = userToKarma
    .filter((karma) => karmaInV2.includes(karma.karma_id.toString()))
    .map((k) => ({
      karmaId: k.karma_id.toString(),
      userId: k.user_id.toString(),
      createdAt: new Date(k.created_at),
      originId: k.origin_type === 'Idea' ? k.origin_id.toString() : null
    }));

  for (let i = 0; i < userToKarmaData.length; i += BATCH_SIZE) {
    const batch = userToKarmaData.slice(i, i + BATCH_SIZE);

    await prisma.userToKarma.createMany({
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
