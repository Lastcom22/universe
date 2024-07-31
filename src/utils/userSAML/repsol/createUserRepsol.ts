import { type dataCity } from '@/components/authentication/register';
import { prisma } from '@/server/db';
import { fetchNewCityData } from '@/utils/geocode/apiService';

export type samlUserRepsol = {
  attributes: {
    sapid?: string;
    email: string;
    name?: string;
    lastname?: string;
    department?: string;
    city?: string;
  };
};

export async function createUserRepsolWithSSO(samlUser: samlUserRepsol) {
  try {
    if (!samlUser.attributes.email[0]) return null;

    let userFound = await prisma.user.findUnique({
      where: {
        email: samlUser.attributes.email[0]
      },
      include: {
        role: true
      }
    });

    if (!userFound) {
        const newData = samlUser.attributes.city && samlUser.attributes.city[0] ? (await fetchNewCityData(samlUser.attributes.city[0],'', true, true)) as dataCity : {formattedAddress: 'madrid', latitude: 0, longitude: 0, country: 'Spain'};
        
        let cities = await prisma.cities.findFirst({
          where: {
            name: {
              contains: newData.formattedAddress,
              mode: 'insensitive'
            }
          }
        });

        if (!cities) {
            cities = await prisma.cities.create({
              data: {
                latitude: newData.latitude.toString(),
                longitude: newData.longitude.toString(),
                name: newData.formattedAddress,
                Countries: {
                  connect: {
                    name: newData.country
                  }
                }
              }
            });
          }


      userFound = await prisma.user.create({
        data: {
          email: samlUser.attributes.email[0],
          name: samlUser.attributes.sapid?.[0],
          confirmed: true,
          emailVerified: new Date(),
          role: {
            connect: {
              name: 'USER'
            }
          },
          details: {
            create: {
              firstName: samlUser.attributes.name?.[0],
              firstLastName: samlUser.attributes.lastname?.[0],
              cityId: cities.id,
              language: 'ES'
            }
          },
          valueExtraFields: {
            create: [
              {
                value: samlUser.attributes.department?.[0] ?? 'error',
                userExtraFieldId: 'clz7fki0l0000mb0ct0hqsv98'
              },
              {
                value: samlUser.attributes.sapid?.[0] ?? 'error',
                userExtraFieldId: 'clz7fljh20001jv0cw2cliudw'
              }
            ]
          }
        },
        include: {
          role: true
        }
      });
    }

    return userFound;
  } catch (error) {
    console.error('Error in createUserWithSSO:', error);
    throw error;
  }
}
