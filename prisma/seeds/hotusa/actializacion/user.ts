/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import usersData from '../../data/hotusa/actualizacion/user.json';

//clx3id27a000sve2seji1z6t0 role

const prisma = new PrismaClient();

const users = usersData;

const userAnonimos = ['266', '783', '1633'];

const userFormat: Prisma.UserCreateManyInput[] = users.map((u: { id: { toString: () => string; }; email: any; confirmed_at: string | number | Date; login: any; encrypted_password: any; password_updated_at: string | number | Date; password_salt: any; created_at: string | number | Date; updated_at: string | number | Date; karma_count: any; image_file_name: any; locked_at: any; }) => ({
  id: u.id.toString(),
  email: u.email,
  emailVerified: u.confirmed_at ? new Date(u.confirmed_at) : null, // no
  confirmed: u.confirmed_at ? true : false, // no
  name: u.login,
  password: u.encrypted_password,  // no
  passwordUpdatedAt: u.password_updated_at ? new Date(u.password_updated_at) : null,
  salt: u.password_salt, // no
  createdAt: new Date(u.created_at),
  updatedAt: new Date(u.updated_at),
  isSSO: false,
  totalKarma: u.karma_count,
  roleId: 'clx3id27a000sve2seji1z6t0',
  image: u.image_file_name ? `https://ideas4all-hotusa.s3.eu-west-1.amazonaws.com/uploads/images/users/${u.id}/original/${u.image_file_name ?? ''}` : null,
  isBlocked: u.locked_at ? true : false, // no
  anonymous: userAnonimos.includes(u.id.toString())
}));


async function main() {

  const createCountries = await prisma.user.createMany({
    data: userFormat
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
