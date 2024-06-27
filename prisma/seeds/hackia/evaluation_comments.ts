/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import evaliations from '../data/hackia/evaluations.json';
import evaluation_comments from '../data/hackia/evaluation_comments.json';
import fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  // Crear un mapeo de IDs antiguos a nuevos IDs
  const idMap = new Map<number, string>();

  const evaluation_commentsFormat: Prisma.CommentCreateManyInput[] = evaluation_comments.map((c) => {
    const newId = uuidv4(); // Generar un nuevo ID
    idMap.set(c.id, newId); // Mapear el ID antiguo al nuevo

    const evaliationsFind = evaliations.find((e) => e.id === c.evaluation_id);

    return ({
      id: newId, // Usar el nuevo ID
      ideaId: evaliationsFind?.idea_id.toString() ?? '',
      userId: evaliationsFind?.user_id.toString() ?? '',
      body: c.comment,
      accepted: false,
      isContribution: false,
      createdAt: new Date(c.created_at),
      type: 'REVISION'
    });
  });

  const createevaluation_comments = await prisma.comment.createMany({
    data: evaluation_commentsFormat
  });

  // Crear un array con el mapeo de IDs antiguos a nuevos
  const idMapArray = Array.from(idMap.entries()).map(([oldId, newId]) => ({
    idAntiguo: oldId,
    nuevo: newId
  }));

  // Escribir el mapeo a un archivo JSON
  fs.writeFileSync('./seeds/data/hackia/evaluation_comments_id_map.json', JSON.stringify(idMapArray, null, 2));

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
