/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import usersData from '../../data/hotusa/actualizacion/user.json';

//clx3id27a000sve2seji1z6t0

const prisma = new PrismaClient();

const users = usersData as any;


const userDetailsFormat: Prisma.UserDetailsCreateManyInput[] = users.map((u: { id: { toString: () => any; }; first_name: any; last_name: any; web: any; bio: any; location_id: { toString: () => any; }; }) => ({
    userId: u.id.toString(),
    firstName: u.first_name,
    firstLastName: u.last_name,
    language: 'ES',
    web: u.web,
    bio: u.bio,
    cityId: u.location_id.toString()
}));


async function main() {

  const createCountries = await prisma.userDetails.createMany({
    data: userDetailsFormat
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
