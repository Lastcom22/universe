/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import membershipData from './seeds/data/santalucia/roomsUser.json';

const prisma = new PrismaClient();

async function main() {
  for (const membership of membershipData) {
    const roomExists = await prisma.room.findUnique({
      where: { id: membership.room_id.toString() },
    });

    const userExists = await prisma.user.findUnique({
      where: { id: membership.user_id.toString() },
    });

    if (roomExists && userExists) {
      await prisma.room.update({
        where: { id: membership.room_id.toString() },
        data: { users: { connect: { id: membership.user_id.toString() } } },
      });
    } else {
      console.log(
        `Skipping: Room ID ${membership.room_id} or User ID ${membership.user_id} does not exist.`
      );
    }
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
