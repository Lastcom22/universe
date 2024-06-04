/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import followers from './data/followers.json';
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
          followingId: user.id.toString(),
        });
      });
    });
    
    
    
    const BATCH_SIZE = 1000;
      for (let i = 0; i < followRelations.length; i += BATCH_SIZE) {
        const batch = followRelations.slice(i, i + BATCH_SIZE);
    
        await prisma.follows.createMany({
          data: batch,
          skipDuplicates: true,
        });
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
