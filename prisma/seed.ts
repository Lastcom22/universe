/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient, type Prisma } from '@prisma/client';
import complaints from './seeds/data/santalucia/abuse_report_item.json';

const prisma = new PrismaClient();

async function main() {
  const complaintsFormat: Prisma.ComplaintsCreateManyInput[] = [];
  const notFoundAbuseReports: typeof complaints = [];

  for (const a of complaints) {
    const exists = await prisma.abuseReport.findUnique({
      where: { id: a.abuse_report_id.toString() },
    });

    if (exists) {
      complaintsFormat.push({
        abuseReportId: a.abuse_report_id.toString(),
        abuseReportTypeId: a.abuse_report_type_id.toString(),
        reason: a.reason,
        createdAt: new Date(a.created_at),
        updatedAt: new Date(a.updated_at),
        userReportId: a.user_id.toString(),
      });
    } else {
      notFoundAbuseReports.push(a);
    }
  }

  if (complaintsFormat.length > 0) {
    await prisma.complaints.createMany({
      data: complaintsFormat,
      skipDuplicates: true,
    });
  }

  // Imprimir los reportes de abuso que no encontraron la idea o el comentario correspondiente
  console.log('Reportes de abuso que no encontraron la idea o el comentario:', notFoundAbuseReports);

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
