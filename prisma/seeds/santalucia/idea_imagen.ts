/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import adjuntos from '../data/santalucia/adjuntos.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 50; 


const compoUrl = (fileName: string) => {
  return encodeURIComponent(fileName);
};

async function main() {
  const ideaUpdates: Record<string, Prisma.IdeaUpdateInput> = {};

  adjuntos.forEach((t) => {
    if (t.attachable_type === 'Idea' && t.attachable_id) {
      const url = `https://ideas4all-santalucia.s3.eu-west-1.amazonaws.com/uploads/attachments/${t.id}/original/${compoUrl(t.attachment_file_name)}`;

      if (!ideaUpdates[t.attachable_id]) {
        ideaUpdates[t.attachable_id] = {};
      }

      if (t.function === 'main_image') {
        ideaUpdates[t.attachable_id].image = url;
      }
    }
  });

  const updateEntries = Object.entries(ideaUpdates);
  for (let i = 0; i < updateEntries.length; i += BATCH_SIZE) {
    const batch = updateEntries.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map(([id, data]) => {
      const updateData: Prisma.IdeaUpdateInput = {
        image: data.image ?? null
      };

      return prisma.idea.update({
        where: { id: id },
        data: updateData,
      });
    });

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
