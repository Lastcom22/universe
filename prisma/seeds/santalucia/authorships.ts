/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import autores from '../data/santalucia/authorships.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 1000;

const userDelete = [
    10352, 10349, 10283, 11030, 10449,
    11530, 10681, 11009, 11702, 10782,
    11540, 11664, 11373, 11965, 11667,
    14811, 11136, 14862, 10762, 10421,
    10652, 15293, 15477, 15471, 15447,
    12171, 14813, 15778, 11014, 15237,
    15279, 15281, 11124, 16535, 16979,
    12079, 17511, 15844
  ];  

async function main() {
  const autorConnections = autores.filter((a)=> !userDelete.includes(a.user_id)).map((autor) => ({
      Ideaid: autor.idea_id.toString(),
      userId: autor.user_id.toString(),
    }));

  for (let i = 0; i < autorConnections.length; i += BATCH_SIZE) {
    const batch = autorConnections.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map((autor) =>
      prisma.idea.update({
        where: { id: autor.Ideaid },
        data: { authors: { connect: { id: autor.userId } } },
      })
    );

    await Promise.all(updatePromises);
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
