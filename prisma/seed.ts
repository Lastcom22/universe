/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import rooms from './seeds/data/santalucia/rooms.json';

  

const prisma = new PrismaClient();

async function main() {
  const createRoomsTranlationsFormat: Prisma.RoomToLanguageCreateManyInput[] = rooms.map((r) => ({
    languageId: 'cly4vl2sy0000ve6szl19885h',
    description: r.description,
    name: r.name,
    publicDescription: r.public_description,
    roomId: r.id.toString()
  }));

  const createRoomsTranslations = await prisma.roomToLanguage.createMany({
    data: createRoomsTranlationsFormat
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
