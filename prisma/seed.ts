/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import status from './seeds/data/status.json';

const prisma = new PrismaClient();

async function main() {
  // Leer datos desde un archivo JSON exportado

  function notificationsLifeCycle({
    title,
    body,
    noComment,
    url,
    textUrl
  }: {
    title: string;
    url: string;
    textUrl: string;
    body: string;
    noComment?: boolean;
  }) {
    // Parte inicial del correo
    let email = `
<table style="max-width: 600px; margin: 0 auto; background-color: #e5e5e5; padding: 28px;">
<tr> 
  <td style="text-align: center; padding: 20px;"> 
    <img src="https://storage.googleapis.com/universe-2024/acronimo_nombre3l.png?GoogleAccessId=universe%40universe-414808.iam.gserviceaccount.com&Expires=1744197421&Signature=ZrbtVeaenCGEoaDXyyARII03cc5uF4Ax%2BPUKuEJbMzAAl6maAuQ3UIkHx6r3sgAtQch3w4%2FfoL3llb7ZWuSSI8MtLTWRV5UtuXlYoVFf6WRabojFFnchRV%2BCrWHBrirKBIQJU8f3ntZ7c7yQNapzgTCRP1lLAOnXtqcuVYIpmpVIhUoPDg3ZeR0yLx%2F7cMfldJNcGVRvsrpafqmoJ2HK0wyWM8b%2BI2pFCVYHVJ2%2FKFfDPaQtf4dOVJwPYIbp8sjByvcAz2qiZDuydlUlC9DazMmvm1rJklD8AC7GqtjKPJS3fZqCSQZ3HcGgaOZ2EVAvxy8sf2aWC%2FXFQULIPyrDrA%3D%3D" alt="logo de Comunidad de Innovación" style="max-width: 150px;">
  </td> 
</tr> 
<tr>
  <td style="padding: 20px;">
    <h2 style="font-weight: bold; margin-bottom: 0.5em;color: #2A2465;">¡Hola %user!</h2>
    <h3>${title}</h3>
  </td>
</tr>    
<tr>
  <td style="padding: 20px;">
    <div style="display: flex;">
      <div style="margin-right: 20px;">
        <img src="%icon" alt="logo del estado" style="max-width: 150px;">
      </div>
      <div style="flex: 1;">
        <p>${body}</p>
      </div>
    </div>
  </td>
</tr>`;

    // Condición para añadir comentario solo si noComment no es true
    if (!noComment) {
      email += `
<tr>
  <td style="padding: 20px;">
    <b>Comentario de experto:</b>
    <p>%comment</p>
  </td>
</tr>`;
    }

    // Parte final del correo
    email += `
<tr>
  <td style="text-align: center; padding: 20px;">
    <a href="${url}" style="display: inline-block; background-color: #2A2465; color: #fff; padding: 10px 20px; text-decoration: none;">${textUrl}</a>
  </td>       
</tr>
</table>

<table style="max-width: 600px; margin: 0 auto; padding: 20px; margin-top: 20px;">
<tr> 
  <td>             
    <img src="https://storage.googleapis.com/universe-2024/acronimo_nombre3l.png?GoogleAccessId=universe%40universe-414808.iam.gserviceaccount.com&Expires=1744197421&Signature=ZrbtVeaenCGEoaDXyyARII03cc5uF4Ax%2BPUKuEJbMzAAl6maAuQ3UIkHx6r3sgAtQch3w4%2FfoL3llb7ZWuSSI8MtLTWRV5UtuXlYoVFf6WRabojFFnchRV%2BCrWHBrirKBIQJU8f3ntZ7c7yQNapzgTCRP1lLAOnXtqcuVYIpmpVIhUoPDg3ZeR0yLx%2F7cMfldJNcGVRvsrpafqmoJ2HK0wyWM8b%2BI2pFCVYHVJ2%2FKFfDPaQtf4dOVJwPYIbp8sjByvcAz2qiZDuydlUlC9DazMmvm1rJklD8AC7GqtjKPJS3fZqCSQZ3HcGgaOZ2EVAvxy8sf2aWC%2FXFQULIPyrDrA%3D%3D" alt="logo de Comunidad de Innovación" style="max-width: 150px;">            
  </td>         
</tr>     
</table>
`;
    return email;
  }

  const createStatusPromises = status.map(async (state) => {
    await prisma.lifeCycle.createMany({
      data: {
        id: state.id.toString(),
        name: state.name,
        comment: state.commentable,
        contribute: false,
        vote: state.votable,
        edit: state.votable,
        hideIdeas: !state.readable,
        order: state.position,
        LifeCycleGroupId: 'clwsd75gk0013vep09mj9na6c'
      },
      skipDuplicates: true
    });

    const notificationLifeCycleInitial = await prisma.notification.create({
      data: {
        code: state.id.toString(),
        name: 'Notificación del estado Initial',
        oneTimeNotification: false,
        info: {
          create: [
            {
              language: {
                connect: {
                  abbreviation: 'ES'
                }
              },
              defaultLink: '/ideas/%id/view',
              defaultSubject: 'Gracias por tu idea',
              defaultText: 'Gracias por tu idea %title',
              defaultEmailText: notificationsLifeCycle({
                title: '¡Gracias por tu idea %title!',
                body: `Tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha sido recibida correctamente y en breve el experto de la categoría procederá a su evaluación. Mientras tanto, tu idea se mostrará en todos los listados generales, podrá recibir nuevos votos y comentarios, otros usuarios podrán construir sobre ella y tú podrás editarla en cualquier momento para mejorarla.`,
                textUrl: 'Quiero ver mi idea',
                url: '%server/ideas/%id/view',
                noComment: true
              })
            }
          ]
        }
      }
    });
  });

  await Promise.all(createStatusPromises);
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
