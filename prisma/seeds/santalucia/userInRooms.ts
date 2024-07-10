/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import membershipData from '../data/santalucia/roomsUser.json';

const prisma = new PrismaClient();

async function main() {
  const membershipPromises = membershipData.map(async (membership) => {
    await prisma.room.update({
      where: { id: membership.room_id.toString() },
      data: { users: { connect: { id: membership.user_id.toString() } } }
    });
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
