/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ExpertFormType, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
async function main() {
  await prisma.$transaction(async (tx) => {
    const techForm = await tx.expertForm.create({ data: { type: ExpertFormType.TECH, name: "Evaluación técnica" } });
    const strategyAlign = await tx.expertFormQuestion.create({
      data: {
        name: 'Alineamiento estratégico',
        weight: 50,
        formId: techForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
    const employeeSatisfaction = await tx.expertFormQuestion.create({
      data: {
        name: 'Satisfacción empleados',
        weight: 30,
        formId: techForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
    const clientSatisfaction = await tx.expertFormQuestion.create({
      data: {
        name: 'Satisfacción clientes',
        weight: 20,
        formId: techForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });

    const viabilityForm = await tx.expertForm.create({ data: { type: ExpertFormType.VIABILITY, name: "Viability Questionnaire" } });
    const cost = await tx.expertFormQuestion.create({
      data: {
        name: 'Coste',
        weight: 1,
        formId: viabilityForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
    const term = await tx.expertFormQuestion.create({
      data: {
        name: 'Plazo',
        weight: 1,
        formId: viabilityForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
    const benefit = await tx.expertFormQuestion.create({
      data: {
        name: 'Beneficio',
        weight: 1,
        formId: viabilityForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
