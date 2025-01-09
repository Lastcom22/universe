import { type dataCity } from '@/components/authentication/register';
import { prisma } from '@/server/db';
import { fetchNewCityData } from '@/utils/geocode/apiService';
import type { Role, User } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export type samlUserRepsol = {
  attributes: {
    sapid?: string[];
    email: string[];
    name?: string[];
    lastname?: string[];
    department?: string[];
    city?: string[];
  };
};

export async function createUserRepsolWithSSO(samlUser: samlUserRepsol) {
  try {
    const email = getAttributeValue(samlUser.attributes.email);
    if (!email) return null;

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
async function findOrCreateUser(email: string, samlUser: samlUserRepsol) {
  let user = await prisma.user.findUnique({
    where: { email },
    include: { role: true }
  });

  if (!user) {
    const cityData = await getCityData(samlUser.attributes.city?.[0]);
    const city = await findOrCreateCity(cityData);

    user = await prisma.user.create({
      data: {
        email,
        name: getAttributeValue(samlUser.attributes.sapid),
        confirmed: true,
        emailVerified: new Date(),
        role: { connect: { name: 'USER' } },
        password: uuidv4(),
        salt: uuidv4(),
        details: {
          create: {
            firstName: getAttributeValue(samlUser.attributes.name),
            firstLastName: getAttributeValue(samlUser.attributes.lastname),
            cityId: city.id,
            language: 'ES'
          }
        },
        valueExtraFields: {
          create: createExtraFields(samlUser)
        }
      },
      include: { role: true }
    });
  }

  return user;
}

// Función para obtener los datos de la ciudad
async function getCityData(cityName?: string) {
  if (cityName) {
    return (await fetchNewCityData(cityName, '', true, true)) as dataCity;
  } else {
    return { formattedAddress: 'Madrid', latitude: 0, longitude: 0, country: 'Spain' };
  }
}

// Función para buscar o crear una ciudad en la base de datos
async function findOrCreateCity(cityData: dataCity) {
  let city = await prisma.cities.findFirst({
    where: {
      name: {
        contains: cityData.formattedAddress,
        mode: 'insensitive'
      }
    }
  });

  if (!city) {
    city = await prisma.cities.create({
      data: {
        latitude: cityData.latitude.toString(),
        longitude: cityData.longitude.toString(),
        name: cityData.formattedAddress,
        Countries: {
          connect: {
            name: cityData.country
          }
        }
      }
    });
  }

  return city;
}

// Función para crear campos extra de usuario
function createExtraFields(samlUser: samlUserRepsol) {
  return [
    {
      value: getAttributeValue(samlUser.attributes.department) ?? '',
      userExtraFieldId: 'clz7fki0l0000mb0ct0hqsv98'
    },
    {
      value: getAttributeValue(samlUser.attributes.sapid) ?? '',
      userExtraFieldId: 'clz7fljh20001jv0cw2cliudw'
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
