/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import room_access_requests from '../data/santalucia/room_access_requests.json';

const prisma = new PrismaClient();

async function main() {
  const createroom_access_requestsFormat: Prisma.RoomInvitationCreateManyInput[] = room_access_requests.map((r) => ({
  roomId: r.room_id.toString(),
  type: 'PETITION',
  createdAt: new Date(r.created_at),
  userId: r.requester_id.toString(),
  managed: (r.accepted_at || r.rejected_at) ? true : false
  }));

  const createroom_access_requests = await prisma.roomInvitation.createMany({
    data: createroom_access_requestsFormat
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
