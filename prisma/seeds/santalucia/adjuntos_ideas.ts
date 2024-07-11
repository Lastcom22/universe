/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import adjuntos from '../data/santalucia/adjuntos.json';

const prisma = new PrismaClient();

const compoUrl = (fileName: string) => {
  return encodeURIComponent(fileName);
};

async function main() {
  const createAdjuntosIdeasFormat: Prisma.AttachmentIdeaCreateManyInput[] = adjuntos
    .filter((adjunto) => adjunto.attachable_type === 'Idea' && adjunto.function !== 'main_image' && adjunto.attachable_id)
    .map((a) => ({
      id: a.id.toString(),
      ideaId: a.attachable_id!.toString(),
      name: a.attachment_file_name,
      path: `https://ideas4all-santalucia.s3.eu-west-1.amazonaws.com/uploads/attachments/${a.id}/original/${compoUrl(a.attachment_file_name)}`,
      size: a.attachment_file_size.toString(),
      type: a.attachable_type ?? '',
      createdAt: new Date(a.created_at),
      updatedAt: new Date(a.updated_at)
    }));

  const createAdjuntosIdea = await prisma.attachmentIdea.createMany({
    data: createAdjuntosIdeasFormat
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
