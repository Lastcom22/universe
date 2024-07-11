/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import abuseReportData from '../data/santalucia/abuse_report.json';

const prisma = new PrismaClient();

async function main() {
  const abuseReports: Prisma.AbuseReportCreateManyInput[] = [];
  const notFoundReports: typeof abuseReportData = [];

  for (const a of abuseReportData) {
    let exists = false;

    if (a.abuse_reportable_type === 'Idea') {
      exists = !!(await prisma.idea.findUnique({
        where: { id: a.abuse_reportable_id.toString() },
      }));
    } else if (a.abuse_reportable_type === 'Comment') {
      exists = !!(await prisma.comment.findUnique({
        where: { id: a.abuse_reportable_id.toString() },
      }));
    }

    if (exists) {
      abuseReports.push({
        id: a.id.toString(),
        type: a.abuse_reportable_type === 'Idea' ? 'IDEA' : 'COMMENT',
        status: a.status === 1 ? 'DENOUNCED' : a.status === 2 ? 'DELETE' : 'DENOUNCED',
        Managed: a.changed_by ? true : false,
        active: true,
        ManagedId: a.changed_by === 'cm@tuiddeas.es' ? '10220' : '10250',
        ideaId: a.abuse_reportable_type === 'Idea' ? a.abuse_reportable_id.toString() : null,
        commentId: a.abuse_reportable_type === 'Comment' ? a.abuse_reportable_id.toString() : null,
      });
    } else {
      notFoundReports.push(a);
    }
  }

  if (abuseReports.length > 0) {
    await prisma.abuseReport.createMany({
      data: abuseReports,
      skipDuplicates: true,
    });
  }

  // Imprimir los reportes de abuso que no encontraron la idea o el comentario correspondiente
  console.log('Reportes de abuso que no encontraron la idea o el comentario:', notFoundReports);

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
