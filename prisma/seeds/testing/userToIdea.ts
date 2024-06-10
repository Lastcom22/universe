import { PrismaClient } from '@prisma/client';
import voteds from '../data/voted.json';
import comments from '../data/comments.json';

const prisma = new PrismaClient();

async function main() {
  // Mapear datos de votos y comentarios
  const userVotes = voteds.map((voted) => ({
    userId: voted.user_id,
    ideaId: voted.voteable_id,
    hasVoted: true,
    createdAt: new Date(voted.created_at),
    updatedAt: new Date(voted.updated_at),
  }));

  const userComments = comments.map((comment) => ({
    userId: comment.user_id,
    ideaId: comment.commentable_id,
    comment: true,
    createdAt: new Date(comment.created_at),
    updatedAt: new Date(comment.updated_at),
  }));

  // Combinar datos y seleccionar la fecha más reciente
  const combinedData = new Map();

  userVotes.forEach((vote) => {
    const key = `${vote.userId}-${vote.ideaId}`;
    if (!combinedData.has(key)) {
      combinedData.set(key, vote);
    } else {
      const existing = combinedData.get(key);
      combinedData.set(key, {
        ...existing,
        hasVoted: true,
        createdAt: new Date(Math.max(existing.createdAt.getTime(), vote.createdAt.getTime())),
        updatedAt: new Date(Math.max(existing.updatedAt.getTime(), vote.updatedAt.getTime())),
      });
    }
  });

  userComments.forEach((comment) => {
    const key = `${comment.userId}-${comment.ideaId}`;
    if (!combinedData.has(key)) {
      combinedData.set(key, comment);
    } else {
      const existing = combinedData.get(key);
      combinedData.set(key, {
        ...existing,
        comment: true,
        createdAt: new Date(Math.max(existing.createdAt.getTime(), comment.createdAt.getTime())),
        updatedAt: new Date(Math.max(existing.updatedAt.getTime(), comment.updatedAt.getTime())),
      });
    }
  });

  // Insertar datos combinados en la base de datos
  const combinedArray = Array.from(combinedData.values());

  for (const data of combinedArray) {
    await prisma.ideaToUser.upsert({
      where: {
        userId_ideaId: {
          userId: data.userId,
          ideaId: data.ideaId,
        },
      },
      update: {
        hasVoted: data.hasVoted || false,
        comment: data.comment || false,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
      create: {
        userId: data.userId,
        ideaId: data.ideaId,
        hasVoted: data.hasVoted || false,
        comment: data.comment || false,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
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
