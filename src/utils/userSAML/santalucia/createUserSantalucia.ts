import { prisma } from '@/server/db';

export interface SAMLAttributesSantalucia {
    [key: string]: string;
  }



const mapAttributesToUser = (attributes: SAMLAttributesSantalucia) => {
    return {
      login: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
      email: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
      sap_id: attributes['nameid'],
      first_name: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
      last_name: attributes['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname'],
      company: attributes['Company'],
    };
  };

export async function createUserSantaLuciaWithSSO(samlUser: SAMLAttributesSantalucia) {
  try {
    const userFormat = mapAttributesToUser(samlUser);

    if (!userFormat.email) return null;

    let userFound = await prisma.user.findUnique({
      where: {
        email: userFormat.email
      },
      include: {
        role: true
      }
    });

    if (!userFound) {
      
      userFound = await prisma.user.create({
        data: {
          email: userFormat.email,
          name: userFormat.sap_id ?? '',
          confirmed: true,
          emailVerified: new Date(),
          role: {
            connect: {
              name: 'USER'
            }
          },
          details: {
            create: {
              firstName: userFormat.first_name ?? '',
              firstLastName: userFormat.last_name ?? ''
            }
          },
          valueExtraFields: {
            create: [
              {
                value: userFormat.company ?? 'error',
                userExtraFieldId: 'clydiawcl0000lc0ct9ptxsfv'
              },
              {
                value: userFormat.sap_id ?? 'error',
                userExtraFieldId: 'clyj5i52r0000l30c95jf9fw6'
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
