/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import userKarma1 from '../data/santalucia/userToKarma1.json';
import userKarma2 from '../data/santalucia/userToKarma2.json';
import userKarma3 from '../data/santalucia/userToKarma3.json';
import userKarma4 from '../data/santalucia/userToKarma4.json';
import deletedUser from '../data/santalucia/missing_user_ids_userKarmas.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 100;

const karmaInV2 = ['489', '491', '492', '493', '498', '499', '500', '506', '507', '508', '522', '523', '526', '720', '765'];

async function main() {

    const combinedUserKarma = [
        ...userKarma1,
        ...userKarma2,
        ...userKarma3,
        ...userKarma4
      ];

  const userToKarmaData: Prisma.UserToKarmaCreateManyInput[] = await Promise.all(
    combinedUserKarma
      .filter((karma) => karmaInV2.includes(karma.karma_id.toString()) && !deletedUser.includes(karma.user_id))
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
