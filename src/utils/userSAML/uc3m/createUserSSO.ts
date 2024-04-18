import { prisma } from "@/server/db";

export type samlUser = {
    attributes: {
        mail_uc3m?: string[];
        nombre?: string[];
        ePA?: string[];
        apellidos?: string[];
        campus?: string[];
    }
}


export async function createUserUc3mWithSSO(samlUser: samlUser) {
    try {
       // if (!samlUser.attributes.mail_uc3m[0]) return null

        let userFound = await prisma.user.findFirst({
            where: {
                email: samlUser.attributes.mail_uc3m?.[0] ?? ''
            },
            include: {
                role: true
            }
        });

        if (!userFound) {
            userFound = await prisma.user.create({
                data: {
                    email: samlUser.attributes.mail_uc3m?.[0] ?? 'test@gmail.com',
                    name: samlUser.attributes.apellidos?.[0],
                    confirmed: true,
                    emailVerified: new Date(),
                    role: {
                        connect: {
                            name: "USER"
                        }
                    },
                    details: {
                        create: {
                            firstName: samlUser.attributes.nombre?.[0],
                            firstLastName: samlUser.attributes.apellidos?.[0]
                        }
                    },
                    valueExtraFields: {
                        create: [
                            {
                                value: samlUser.attributes.ePA?.[0] ?? 'error',
                                userExtraFieldId: 'clv4igcal0000js0foylhlnos'
                            },
                            {
                                value: samlUser.attributes.campus?.[0] ?? 'error',
                                userExtraFieldId: 'clv5flvyj0000mk0frvp8xdag'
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
        console.error("Error in createUserWithSSO:", error);
        throw error;
    }
}

