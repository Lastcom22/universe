/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import followers from '../data/followers.json';
const prisma = new PrismaClient();

type FollowRelation = {
  followerId: string;
  followingId: string;
};

async function main() {
  const followRelations: FollowRelation[] = [];

  followers.forEach((user) => {
    user.followers.forEach((follower) => {
      followRelations.push({
        followerId: follower.id.toString(),
        followingId: user.id.toString()
      });
    });
  });

  await prisma.follows.createMany({
    data: followRelations,
    skipDuplicates: true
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
