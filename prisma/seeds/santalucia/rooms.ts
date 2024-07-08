/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import rooms from '../data/santalucia/rooms.json';

const compoUrl = (fileName: string) => {
    return encodeURIComponent(fileName);
  };
  

const prisma = new PrismaClient();

async function main() {
  const createRoomsFormat: Prisma.RoomCreateManyInput[] = rooms.map((r) => ({
    createdAt: new Date(r.created_at),
    access: r.join_strategy === 'only_by_invitation' ? 'INVITATION' : r.join_strategy === 'by_request_or_invitation' ? 'PETITION' : 'DIRECT',
    id: r.id.toString(),
    freeIdeation: r.allow_ideas_out_of_concursos,
    secret: r.secret,
    withoutExtrafields: r.without_extrafields,
    image: r.image_file_name ? `https://ideas4all-santalucia.s3.eu-west-1.amazonaws.com/uploads/images/rooms/${r.id}/original/${compoUrl(r.image_file_name ?? '')}` : null,
  }));

  const createRooms = await prisma.room.createMany({
    data: createRoomsFormat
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
