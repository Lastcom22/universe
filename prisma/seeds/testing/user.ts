/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import voted from '../data/voted.json';
import coment from '../data/comments.json';
import followers from '../data/followers.json';
const prisma = new PrismaClient();


async function main() {
  // Leer datos desde un archivo JSON exportado

  // Transformar los usuarios para el formato de createMany
  const uservoted = voted.map((voted) => ({
    userId: voted.user_id,
    hasVoted: true,
    createdAt: voted.created_at,
    updatedAt: voted.updated_at
  }));

  const userComment = coment.map((c) => ({
    userId: c.user_id,
    comment: true,
    createdAt: c.created_at,
    updatedAt: c.updated_at
  }));

  // Crear los usuarios en la base de datos


const contributions = await prisma.bag.createMany({
data: {

}
});

const fileName = "teléfono-y-cuchillo1.jpg";
const encodedFileName = encodeURIComponent(fileName);
console.log(encodedFileName); // "tel%C3%A9fono-y-cuchillo1.jpg"

const com = await prisma.complaints.createMany({
  data: {
  abuseReportId: '',
  abuseReportTypeId: '',
  reason: '',
  createdAt: '',
  updatedAt: '',
  userReportId: '',

  }
  });







  // Transformar los detalles para el formato de createMany
  const userDetailsData = users.map((user) => ({
    userId: user.id.toString(),
    firstName: user.first_name,
    firstLastName: user.last_name,
    language: 'ES',
    web: user.web,
    bio: user.bio
  }));

  // Crear los detalles en la base de datos
  await prisma.userDetails.createMany({
    data: userDetailsData,
    skipDuplicates: true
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
