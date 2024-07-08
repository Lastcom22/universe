/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { type Prisma, PrismaClient } from '@prisma/client';
import usersData from '../data/santalucia/users.json';

//clxnjc93d000tvesstoxsd0bw role

const compoUrl = (fileName: string) => {
    return encodeURIComponent(fileName);
  };
  

const prisma = new PrismaClient();

const users = usersData as any;

const identifyAnonymousUser = (email: string) => {
    const regex = /^user-[0-9a-fA-F]{20}@ideas4all\.com$/;
    return regex.test(email);
  };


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
  isSSO: true,
  totalKarma: u.karma_count,
  roleId: 'cly4vlccc000sve6sripnc59v',
  image: u.image_file_name ? `https://ideas4all-santalucia.s3.eu-west-1.amazonaws.com/uploads/images/users/${u.id}/original/${compoUrl(u.image_file_name ?? '')}` : null,
  isBlocked: u.locked_at ? true : false, // no
  anonymous: identifyAnonymousUser(u.email)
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
