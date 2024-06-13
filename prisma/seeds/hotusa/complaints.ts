/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import complaints from '../data/hotusa/complaints.json';

const prisma = new PrismaClient();

async function main() {
  const complaintsFormat: Prisma.ComplaintsCreateManyInput[] = complaints.map((a) => ({
    abuseReportId: a.abuse_report_id.toString(),
    abuseReportTypeId: a.abuse_report_type_id.toString(),
    reason: a.reason,
    createdAt: new Date(a.created_at),
    updatedAt: new Date(a.updated_at),
    userReportId: a.user_id.toString()

  }));

  const Createcomplaints = await prisma.complaints.createMany({
    data: complaintsFormat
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
