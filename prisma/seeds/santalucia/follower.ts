/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import followers from '../data/santalucia/follower.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 5000;

type FollowerData = {
  name: string;
  id: number;
  followers: { id: number; name: string }[];
};

async function main() {
  const followerFormat: Prisma.FollowsCreateManyInput[] = [];

  followers.forEach((f: FollowerData) => {
    f.followers.forEach((follower) => {
      followerFormat.push({
        followerId: follower.id.toString(),  
        followingId: f.id.toString()
      });
    });
  });

  for (let i = 0; i < followerFormat.length; i += BATCH_SIZE) {
    const batch = followerFormat.slice(i, i + BATCH_SIZE);

    await prisma.follows.createMany({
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
