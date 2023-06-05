import { PrismaClient, type Prisma } from "@prisma/client";
import { api } from "../api";

const addKarmaPoints = async (tx: PrismaClient, userId: string, code: string) => {

    const user = await tx.user.findUniqueOrThrow({
        where: {
          id: userId
        }
      });

    const karma = await tx.karma.findFirst({
        where: {
            code: code
        }
    })

    tx.userToKarma.create({
    data:
      {
        userId: userId,
        karmaId: karma!.id,
      
    }}).then(async ()=> {
        await tx.user.update({
            data: {
              totalKarma: user.totalKarma ?? 0  + karma!.value
            },
            where: {
              id: userId
            }
          });

    }).catch(err=>console.log(err))

}

export default addKarmaPoints