/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import adjuntos from '../data/santalucia/adjuntos.json';

const prisma = new PrismaClient();
const BATCH_SIZE = 50; // Tamaño del lote, ajusta según tus necesidades


const compoUrl = (fileName: string) => {
  return encodeURIComponent(fileName);
};

async function main() {
  const contestUpdates: Record<string, Prisma.ContestUpdateInput> = {};

  adjuntos.forEach((t) => {
    if (t.attachable_type === 'Concurso' && t.attachable_id) {
      const url = `https://ideas4all-santalucia.s3.eu-west-1.amazonaws.com/uploads/attachments/${t.id}/original/${compoUrl(t.attachment_file_name)}`;

      if (!contestUpdates[t.attachable_id]) {
        contestUpdates[t.attachable_id] = {};
      }

      if (t.function === 'main_image') {
        contestUpdates[t.attachable_id].image = url;
      } else if (t.function === 'legal_bases') {
        const existing = contestUpdates[t.attachable_id].legalBases;

        if (!existing || new Date(t.attachment_updated_at) > new Date(existing.updatedAt)) {
          contestUpdates[t.attachable_id].legalBases = url;
        }
      }
    }
  });

  const updateEntries = Object.entries(contestUpdates);
  for (let i = 0; i < updateEntries.length; i += BATCH_SIZE) {
    const batch = updateEntries.slice(i, i + BATCH_SIZE);

    const updatePromises = batch.map(([id, data]) => {
      const updateData: Prisma.ContestUpdateInput = {
        image: data.image,
        legalBases: data.legalBases,
      };

      return prisma.contest.update({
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
