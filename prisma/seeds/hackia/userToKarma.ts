/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import userToKarma from '../data/hackia/userToKarma.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100;

const karmaInV2 = ['14', '15', '16', '22', '23', '24', '4', '42', '43', '49', '50', '6', '7', '8', '9'];

async function main() {
  const userToKarmaData: Prisma.UserToKarmaCreateManyInput[] = await Promise.all(
    userToKarma
      .filter((karma) => karmaInV2.includes(karma.karma_id.toString()))
      .map(async (k) => {
        const exists = k.origin_type === 'Idea'
          ? await prisma.idea.findUnique({ where: { id: k.origin_id.toString() } })
          : true; // Aquí puedes agregar más verificaciones según el tipo de origen
        
     
          return {
            karmaId: k.karma_id.toString(),
            userId: k.user_id.toString(),
            createdAt: new Date(k.created_at),
            originId: (k.origin_type === 'Idea' && exists) ? k.origin_id.toString() : null
          };
      })
  );

  const validUserToKarmaData = userToKarmaData.filter((data) => data !== null);

  for (let i = 0; i < validUserToKarmaData.length; i += BATCH_SIZE) {
    const batch = validUserToKarmaData.slice(i, i + BATCH_SIZE);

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
