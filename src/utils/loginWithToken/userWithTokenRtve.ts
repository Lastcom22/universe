import { prisma } from '@/server/db';
import { fetchNewCityData } from '../geocode/apiService';
import { type dataCity } from '@/components/authentication/register';
import { v4 as uuidv4 } from 'uuid';
import { getUsernameFromEmail } from '../emailUtils';

type UserRtve = {
  email?: string;
  sap_id?: string;
  first_name?: string;
  last_name?: string;
  location?: string;
};

export async function sessionUserRtve(user: UserRtve) {
  if (!user.email || !user.first_name || !user.last_name) {
    throw new Error('Incomplete user data');
  }

  try {
    let userSession = await prisma.user.findUnique({
      where: { email: user.email },
      include: { role: true }
    });

    if (!userSession) {
      const dateNow = new Date();

      const newDataCity = user.location
        ? ((await fetchNewCityData(user.location, '', true, true)) as dataCity)
        : { formattedAddress: 'Madrid', latitude: 0, longitude: 0, country: 'Spain' };

      let city = await prisma.cities.findFirst({
        where: {
          name: {
            contains: newDataCity.formattedAddress,
            mode: 'insensitive'
          }
        }
      });

      if (!city) {
        city = await prisma.cities.create({
          data: {
            latitude: newDataCity.latitude.toString(),
            longitude: newDataCity.longitude.toString(),
            name: newDataCity.formattedAddress,
            Countries: {
              connect: {
                name: newDataCity.country
              }
            }
          }
        });
      }

      userSession = await prisma.user.create({
        data: {
          email: user.email,
          isSSO: true,
          confirmed: true,
          name: getUsernameFromEmail(user.email),
          password: uuidv4(),
          salt: uuidv4(),
          emailVerified: dateNow,
          role: {
            connect: { name: 'USER' }
          },
          details: {
            create: {
              language: 'ES',
              firstName: user.first_name,
              firstLastName: user.last_name,
              cityId: city.id
            }
          },
          valueExtraFields: {
            create: createExtraFields(user)
          }
        },
        include: { role: true }
      });
    }

    return {
      user: {
        ...userSession,
        role: userSession?.role ?? null,
        createdAt: userSession?.createdAt?.getTime(),
        updatedAt: userSession?.updatedAt?.getTime(),
        emailVerified: userSession?.emailVerified?.getTime() ?? null,
        lastConnectionAt: userSession?.lastConnectionAt?.getTime() ?? null,
        passwordUpdatedAt: userSession?.passwordUpdatedAt?.getTime() ?? null
      }
    };
  } catch (error) {
    console.error('Error handling user session:', error);
    throw new Error('Failed to handle user session');
  }
}

function createExtraFields(user: UserRtve) {
  return [
    {
      value: user.sap_id ?? '',
      userExtraFieldId: 'cm0biy8zv0000l60czeckouby'
    }
  ];
}
