import { prisma } from '@/server/db';
import { getUsernameFromEmail, isValidEmail } from '@/utils/emailUtils';
import addKarmaPoints from '@/utils/karma/karma-points';
import type { Role, User } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export type samlUserBpd = {
  attributes: {
    email?: string[];
    sapId?: string[];
    firstName?: string[];
    lastName?: string[];
  };
};

export async function createUserBpdWithSSO(samlUser: samlUserBpd) {
  try {
    const email = getAttributeValue(samlUser.attributes.email);
    if (!email || !isValidEmail(email)) return null;

    const user = await findOrCreateUser(email, samlUser);
    return formatUserResponse(user);
  } catch (error) {
    console.error('Error in createUserWithSSO:', error);
    throw error;
  }
}

// Función auxiliar para obtener el primer valor de un array
function getAttributeValue(attribute?: string[]): string | undefined {
  return attribute?.[0];
}

// Función para buscar o crear el usuario
async function findOrCreateUser(email: string, samlUser: samlUserBpd) {
  let user = await prisma.user.findUnique({
    where: { email },
    include: { role: true }
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        name: getUsernameFromEmail(email),
        confirmed: true,
        emailVerified: new Date(),
        password: uuidv4(),
        salt: uuidv4(),
        isSSO: true,
        role: { connect: { name: 'USER' } },
        details: {
          create: {
            firstName: getAttributeValue(samlUser.attributes.firstName),
            firstLastName: getAttributeValue(samlUser.attributes.lastName),
            cityId: '203',
            language: 'ES'
          }
        },
        valueExtraFields: {
          create: createExtraFields(samlUser)
        }
      },
      include: { role: true }
    });
    await addKarmaPoints(prisma, user.id, 'k-new-user');
  }

  return user;
}

// Función para crear campos extra de usuario
function createExtraFields(samlUser: samlUserBpd) {
  return [
    {
      value: getAttributeValue(samlUser.attributes.sapId) ?? '',
      userExtraFieldId: 'clztxq7qy0000l30cfbuud6al'
    }
  ];
}

// Función para formatear la respuesta del usuario
function formatUserResponse(user: User & { role: Role | null }) {
  return {
    ...user,
    role: user?.role ?? null,
    createdAt: user?.createdAt?.getTime(),
    updatedAt: user?.updatedAt?.getTime(),
    emailVerified: user?.emailVerified?.getTime() ?? null,
    lastConnectionAt: user?.lastConnectionAt?.getTime() ?? null,
    passwordUpdatedAt: user?.passwordUpdatedAt?.getTime() ?? null
  };
}
