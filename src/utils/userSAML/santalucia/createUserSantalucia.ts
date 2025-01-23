import { prisma } from '@/server/db';
import addKarmaPoints from '@/utils/karma/karma-points';
import type { Role, User } from '@prisma/client';

export interface SAMLAttributesSantalucia {
  [key: string]: string;
}

export async function createUserSantaLuciaWithSSO(samlUser: SAMLAttributesSantalucia) {
  try {
    const userFormat = mapAttributesToUser(samlUser);

    if (!userFormat.email) return null;

    const user = await findOrCreateUser(userFormat);

    return formatUserResponse(user);
  } catch (error) {
    console.error('Error in createUserWithSSO:', error);
    throw error;
  }
}

// Función para mapear los atributos SAML a un formato de usuario estándar
const mapAttributesToUser = (attributes: SAMLAttributesSantalucia) => {
  return {
    login: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
    email: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
    sap_id: attributes['nameid'],
    first_name: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
    last_name: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname'],
    company: attributes['Company']
  };
};

// Función para buscar o crear un usuario
async function findOrCreateUser(userFormat: ReturnType<typeof mapAttributesToUser>) {
  let user = await prisma.user.findUnique({
    where: { email: userFormat.email },
    include: { role: true }
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: userFormat.email,
        name: userFormat.login ?? '',
        confirmed: true,
        emailVerified: new Date(),
        role: { connect: { name: 'USER' } },
        details: {
          create: {
            firstName: userFormat.first_name ?? '',
            firstLastName: userFormat.last_name ?? ''
          }
        },
        valueExtraFields: {
          create: createExtraFields(userFormat)
        }
      },
      include: { role: true }
    });
    await addKarmaPoints(prisma, user.id, 'k-new-user');
  }

  return user;
}

// Función para crear campos extra de usuario
function createExtraFields(userFormat: ReturnType<typeof mapAttributesToUser>) {
  return [
    {
      value: userFormat.company ?? 'error',
      userExtraFieldId: 'clydiawcl0000lc0ct9ptxsfv'
    },
    {
      value: userFormat.sap_id ?? 'error',
      userExtraFieldId: 'clyj5i52r0000l30c95jf9fw6'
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
