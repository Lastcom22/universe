/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ExpertFormType, PrismaClient } from '@prisma/client';
import karmaPoints from './data/karmaPoints.json';
import countries from './data/countries.json';

const prisma = new PrismaClient();

const createKarma = async () => {
  const formattedKarma = karmaPoints.map(({ id, ...k }) => k);
  await prisma.karma.createMany({
    data: formattedKarma,
    skipDuplicates: true
  });
};

async function main() {
  const adminPermissions = [
    {
      identifier: 'view_notification',
      name: 'View notification'
    },
    {
      identifier: 'create_notification',
      name: 'Create notification'
    },
    {
      identifier: 'update_notification',
      name: 'Update notification'
    },
    {
      identifier: 'view_contest',
      name: 'View contest'
    },
    {
      identifier: 'create_contest',
      name: 'Create contest'
    },
    {
      identifier: 'update_contest',
      name: 'Update contest'
    },
    {
      identifier: 'view_idea',
      name: 'View idea'
    },
    {
      identifier: 'create_idea',
      name: 'Create idea'
    },
    {
      identifier: 'update_idea',
      name: 'Update idea'
    },
    {
      identifier: 'view_permission',
      name: 'View permission'
    },
    {
      identifier: 'create_permission',
      name: 'Create permission'
    },
    {
      identifier: 'update_permission',
      name: 'Update permission'
    },
    {
      identifier: 'view_role',
      name: 'View role'
    },
    {
      identifier: 'create_role',
      name: 'Create role'
    },
    {
      identifier: 'update_role',
      name: 'Update role'
    },
    {
      identifier: 'view_room',
      name: 'View room'
    },
    {
      identifier: 'create_room',
      name: 'Create room'
    },
    {
      identifier: 'update_user',
      name: 'Update user'
    },
    {
      identifier: 'deleteUser_room',
      name: 'User room'
    },
    {
      identifier: 'update_room',
      name: 'Update room'
    },
    {
      identifier: 'view_expert_area',
      name: 'View expert area'
    },
    {
      identifier: 'create_update_idea_extra_fields',
      name: 'Create & update idea extra fields'
    },
    {
      identifier: 'view_user_extra_fields',
      name: 'View user extra fields'
    },
    {
      identifier: 'create_page',
      name: 'Create page'
    },
    {
      identifier: 'create_update_user_extra_field',
      name: 'Create & update user extra fields'
    },
    {
      identifier: 'view_idea_extra_field',
      name: 'View idea extra field'
    }
  ];

  const languageTest = await prisma.language.create({
    data: {
      name: 'English',
      abbreviation: 'EN',
      active: true
    }
  });

  const languageTestEs = await prisma.language.create({
    data: {
      name: 'Español',
      abbreviation: 'ES',
      active: true
    }
  });

  const admin = await prisma.role.create({
    data: {
      name: 'ADMIN',
      permissions: {
        create: adminPermissions
      }
    }
  });

  const permissionExpertAndUser = await prisma.permission.findMany({
    where: {
      identifier: {
        in: ['view_contest', 'view_room', 'create_idea']
      }
    }
  });

  const user = await prisma.role.create({
    data: {
      name: 'USER',
      permissions: {
        connect: permissionExpertAndUser.map((permission) => ({ id: permission.id }))
      }
    }
  });

  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@admin.com',
      image: 'https://imagenes.diariodenavarra.es/files/image_645_359/uploads/2021/02/18/60ae5c9db9f42.jpeg',
      roleId: admin.id
    }
  });

  const userUser = await prisma.user.create({
    data: {
      name: 'user',
      email: 'user@user.com',
      image:
        'https://www.google.com/url?sa=i&url=https%3A%2F%2Fwonder-day.com%2Fes%2Ffotos-de-perfil-gatos-meme%2F&psig=AOvVaw2_WRUrxps2D16WbI0yWdBq&ust=1683716149561000&source=images&cd=vfe&ved=0CBEQjRxqFwoTCKDv2smJ6P4CFQAAAAAdAAAAABAJ',
      roleId: user.id,
      permissions: {
        create: [
          {
            identifier: 'edit_idea',
            name: 'Edit idea'
          }
        ]
      }
    }
  });

  const permissionCms = await prisma.permission.findMany({
    where: {
      identifier: {
        in: ['create_page', 'view_contest', 'view_room', 'create_idea']
      }
    }
  });

  const cms = await prisma.role.create({
    data: {
      name: 'CMS',
      permissions: {
        connect: permissionCms.map((permission) => ({ id: permission.id }))
      }
    }
  });

  const expert = await prisma.role.create({
    data: {
      name: 'EXPERT',
      permissions: {
        connect: permissionExpertAndUser.map((permission) => ({ id: permission.id }))
      }
    }
  });

  const permissionBackOffice = await prisma.permission.findMany({
    where: {
      NOT: {
        identifier: 'update_user'
      }
    }
  });

  const backoffice = await prisma.role.create({
    data: {
      name: 'BACKOFFICE',
      permissions: {
        connect: permissionBackOffice.map((permission) => ({ id: permission.id }))
      }
    }
  });

  const categoryTest = await prisma.category.create({
    data: {
      name: 'category 1',
      contestExclusive: false,
      roomExclusive: false,
      selectable: true,
      color: '#000',
      image: '/assets/images/goals.png'
    }
  });

  const lifeCycleGroupInitial = await prisma.lifeCycleGroup.create({
    data: {
      name: 'Etapa inicial',
      order: 0
    }
  });

  const lifeCycleGroupRefined = await prisma.lifeCycleGroup.create({
    data: {
      name: 'Etapa refinada',
      order: 1
    }
  });

  const lifeCycleGroupFinal = await prisma.lifeCycleGroup.create({
    data: {
      name: 'Etapa final',
      order: 2
    }
  });

  const lifeCycleGroupOutput = await prisma.lifeCycleGroup.create({
    data: {
      name: 'Etapa de salida',
      order: 3
    }
  });

  const lifeCycleInitial = await prisma.lifeCycle.create({
    data: {
      name: 'Recibida',
      order: 0,
      edit: true,
      comment: true,
      contribute: true,
      vote: true,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroupInitial.id
        }
      }
    }
  });

  const notificationLifeCycleInitial = await prisma.notification.create({
    data: {
      code: lifeCycleInitial.id,
      name: 'Notificación del estado Initial',
      oneTimeNotification: false,
      info: {
        create: [
          {
            languageId: languageTestEs.id,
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
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Thank You for Your Idea',
            defaultText: 'Thank you for your idea %title',
            defaultEmailText: notificationsLifeCycle({
              title: 'Thank you for your idea %title!',
              body: `Your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has been successfully received and will soon be evaluated by the category expert. In the meantime, your idea will be displayed in all general listings, may receive new votes and comments, other users can build upon it, and you can edit it at any time to improve it.`,
              textUrl: 'I want to see my idea',
              url: '%server/ideas/%id/view',
              noComment: true
            })
          }
        ]
      }
    }
  });

  const lifeCycledSelected = await prisma.lifeCycle.create({
    data: {
      name: 'Seleccionada',
      edit: false,
      comment: true,
      contribute: false,
      vote: true,
      order: 1,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroupRefined.id
        }
      }
    }
  });

  const notificationLifeCycleSelected = await prisma.notification.create({
    data: {
      code: lifeCycledSelected.id,
      name: 'Notificación del estado Seleccionada',
      oneTimeNotification: false,
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Enhorabuena, tu idea %title está seleccionada',
            defaultText: 'Tu idea %title ha cambiado al estado: "Seleccionada"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Tu idea "%title" ha pasado de "%secondTitle" a "seleccionada"',
              body: `¡Enhorabuena! Los expertos de la categoría han seleccionado tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> para que el Comité o los Sponsors valoren su implantación. Tu idea podrá seguir recibiendo nuevos votos y comentarios. Pero a partir de este momento no podrás editarla y no se podrá construir sobre ella.`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Congratulations, your idea %title has been selected',
            defaultText: 'Your idea %title has changed to the state: "Selected"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Your idea "%title" has moved from "%secondTitle" to "selected"',
              body: `Congratulations! The category experts have selected your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> for the Committee or Sponsors to assess its implementation. Your idea can still receive new votes and comments. However, from this moment on, you will not be able to edit it, and no further building on it will be possible.`,
              textUrl: 'I want to see my idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const lifeCycledImprove = await prisma.lifeCycle.create({
    data: {
      name: 'Necesita mejorar',
      order: 2,
      edit: true,
      comment: true,
      contribute: true,
      vote: true,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroupRefined.id
        }
      }
    }
  });

  const notificationLifeCycleImprove = await prisma.notification.create({
    data: {
      code: lifeCycledImprove.id,
      name: 'Notificación del estado Necesita mejorar',
      oneTimeNotification: false,
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Tu idea %title ha cambiado al estado: "Necesita mejorar"',
            defaultText: 'Tu idea %title ha cambiado al estado: <b>"Necesita mejorar"</b>',
            defaultEmailText: notificationsLifeCycle({
              title: 'Tu idea "%title" ha pasado de "%secondTitle" a "Necesita mejorar"',
              body: `¡Enhorabuena! Los expertos de la categoría consideran que tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> es prometedora y por tanto, ideas4all ya se está fijando en ella de manera especial. Sin embargo, para que pueda seguir avanzando hasta su implantación es necesario que la refines un poco más. Cualquier minuto que dediques a mejorarla merece la pena y por eso te animamos a que lo hagas. Mientras tanto, podrá seguir recibiendo nuevos votos y comentarios.`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Your idea %title has changed to the state: "to Improve"',
            defaultText: 'Your idea %title has changed to the state: <b>"to Improve"</b>',
            defaultEmailText: notificationsLifeCycle({
              title: 'Your idea "%title" has moved from "%secondTitle" to "to Improve"',
              body: `Congratulations! The category experts believe your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> holds promise and thus, ideas4all is now paying special attention to it. However, for it to progress further towards implementation, it needs some refinement. Any time you spend improving it is worthwhile, and we encourage you to do so. In the meantime, it will continue to receive new votes and comments.`,
              textUrl: 'I want to see my idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const lifeCycledPlanned = await prisma.lifeCycle.create({
    data: {
      name: 'Planificada',
      order: 3,
      edit: false,
      comment: true,
      contribute: false,
      vote: true,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroupFinal.id
        }
      }
    }
  });

  const notificationLifeCyclePlanned = await prisma.notification.create({
    data: {
      code: lifeCycledPlanned.id,
      name: 'Notificación del estado Planificada',
      oneTimeNotification: false,
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Tu idea ha cambiado al estado: Planificada',
            defaultText: 'Tu idea %title ha cambiado al estado: "Planificada"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Tu idea "%title" ha pasado de "%secondTitle" a "Planificada"',
              body: `¡Enhorabuena! El Comité o los Sponsors han decidido planificar tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> para su implantación. A partir de este momento no podrás editarla ni se podrá construir sobre ella. Pero sí podrá seguir recibiendo nuevos votos y comentarios.`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Your idea has changed to the state: Planned',
            defaultText: 'Your idea %title has changed to the state: "Planned"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Your idea "%title" has moved from "%secondTitle" to "Planned"',
              body: `Congratulations! The Committee or Sponsors have decided to plan your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> for implementation. From this point on, you will not be able to edit it nor will it be possible to build upon it. However, it will still be able to receive new votes and comments.`,
              textUrl: 'I want to see my idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const lifeCycledImplanted = await prisma.lifeCycle.create({
    data: {
      name: 'Implantada',
      edit: false,
      comment: false,
      contribute: false,
      vote: false,
      order: 4,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroupFinal.id
        }
      }
    }
  });

  const notificationLifeCycleImplanted = await prisma.notification.create({
    data: {
      code: lifeCycledImplanted.id,
      name: 'Notificación del estado Implantada',
      oneTimeNotification: false,
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Enhorabuena, tu idea está Implantada',
            defaultText: 'Enhorabuena, tu idea %title ha cambiado al estado: "Implantada"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Tu idea "%title" ha pasado de "%secondTitle" a "Implantada"',
              body: `¡Enhorabuena Innovador! Tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha sido implantada con éxito. Para evitar que sea modificada ya no podrás editarla. Tampoco se podrá construir sobre ella ni podrá seguir recibiendo nuevos votos ni comentarios.`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Congratulations, your idea is now Implemented',
            defaultText: 'Congratulations, your idea %title has changed to the state: "Implemented"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Your idea "%title" has moved from "%secondTitle" to "Implemented"',
              body: `Congratulations Innovator! Your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has been successfully implemented. To prevent any modifications, you will no longer be able to edit it. It also cannot be built upon further, nor will it continue to receive new votes or comments.`,
              textUrl: 'I want to see my idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const lifeCycledArchived = await prisma.lifeCycle.create({
    data: {
      name: 'Archivada',
      edit: true,
      comment: true,
      contribute: true,
      vote: true,
      order: 5,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroupFinal.id
        }
      }
    }
  });

  const notificationLifeCycleArchived = await prisma.notification.create({
    data: {
      code: lifeCycledArchived.id,
      name: 'Notificación del estado Archivada',
      oneTimeNotification: false,
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Tu idea ha cambiado al estado Archivada',
            defaultText: 'Tu idea %title ha cambiado al estado: "Archivada"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Tu idea "%title" ha pasado de "%secondTitle" a "Archivada"',
              body: `Tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha sido archivada. Revisa los comentarios para conocer el motivo por el que ha sido archivada, si no está indicado puedes preguntar al experto de la categoría.`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Your idea has changed to the state Archived',
            defaultText: 'Your idea %title has changed to the state: "Archived"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Your idea "%title" has moved from "%secondTitle" to "Archived"',
              body: `Your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has been archived. Check the comments to understand why it was archived, or you can ask the category expert if it's not specified.`,
              textUrl: 'I want to see my idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const lifeCycledFuture = await prisma.lifeCycle.create({
    data: {
      name: 'A futuro',
      edit: true,
      comment: true,
      contribute: true,
      vote: true,
      order: 6,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroupOutput.id
        }
      }
    }
  });

  const notificationLifeCycleFuture = await prisma.notification.create({
    data: {
      code: lifeCycledFuture.id,
      name: 'Notificación del estado A futuro',
      oneTimeNotification: false,
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Tu idea ha cambiado al estado: A futuro',
            defaultText: 'Tu idea %title ha cambiado al estado: "A futuro"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Tu idea "%title" ha pasado de "%secondTitle" a "A futuro"',
              body: `Aunque tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha sido clasificada de interés para la compañía, no es posible llevarla a la práctica en este momento. Sin embargo, la dejamos almacenada en este estado para poder retomarla cuando se den las condiciones apropiadas. Mientras tanto, podrá seguir recibiendo votos y comentarios. Otros usuarios podrán construir sobre ella y tú podrás editarla en cualquier momento`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Your idea has changed to the state: For the Future',
            defaultText: 'Your idea %title has changed to the state: "For the Future"',
            defaultEmailText: notificationsLifeCycle({
              title: 'Your idea "%title" has moved from "%secondTitle" to "For the Future"',
              body: `While your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has been classified as of interest to the company, it cannot be implemented at this moment. However, we are keeping it stored in this state so we can revisit it when conditions are right. In the meantime, it will continue to receive votes and comments. Other users can build on it, and you can edit it at any time`,
              textUrl: 'I want to see my idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const contest = await prisma.contest.create({
    data: {
      contestInfo: {
        create: {
          title: 'Present contest',
          description: 'Test contest',
          languageId: languageTest.id
        }
      },
      privateIdeation: false,
      startDate: new Date('2023-01-15'),
      endDate: new Date('2023-06-23'),
      categories: {
        connect: [
          {
            id: categoryTest.id
          }
        ]
      }
    }
  });

  const ideaTest = await prisma.idea.create({
    data: {
      description:
        "Hide when guests come over lick arm hair for throw down all the stuff in the kitchen pooping rainbow while flying in a toasted bread costume in space. Claw your carpet in places everyone can see - why hide my amazing artistic clawing skills?. Lick the curtain just to be annoying flex claws on the human's belly and purr like a lawnmower but have secret plans why dog in house? i'm the sole ruler of this home and its inhabitants smelly, stupid dogs, inferior furballs time for night-hunt, human freakout and growl at dogs in my sleep mouse hell is other people. Destroy dog chase little red dot someday it will be mine! eat all the power cords so lick human with sandpaper tongue munch on tasty moths vommit food and eat it again small kitty warm kitty little balls of fur. Funny little cat chirrup noise shaking upright tail when standing next to you eat half my food and ask for more. Bleghbleghvomit my furball really tie the room together run at 3am eat a rug and furry furry hairs everywhere oh no human coming lie on counter don't get off counter but howl on top of tall thing. Fish i must find my red catnip fishy fish tuxedo cats always looking dapper look at dog hiiiiiisssss yet jump on human and sleep on her all night long be long in the bed, purr in the morning and then give a bite to every human around for not waking up request food, purr loud scratch the walls, the floor, the windows, the humans. What the heck just happened, something feels fishy good morning sunshine hunt anything that moves, but if it fits, i sits i vomit in the bed in the middle of the night, and ask for petting stinky cat. Stuff and things lick arm hair. Kitty run to human with blood on mouth from frenzied attack on poor innocent mouse, don't i look cute? love to play with owner's hair tie yet hopped up on catnip, climb leg. Spill litter box, scratch at owner, destroy all furniture, especially couch. Nyan nyan goes the cat, scraaaaape scraaaape goes the walls when the cat murders them with its claws annoy the old grumpy cat, start a fight and then retreat to wash when i lose sleep on my human's head and find a way to fit in tiny box and leave hair everywhere. Lick master's hand at first then bite because im moody ptracy, so milk the cow try to hold own back foot to clean it but foot reflexively kicks you in face, go into a rage and bite own foot, hard meow meow pee in shoe, or roll over and sun my belly yet my water bowl is clean and freshly replenished, so i'll drink from the toilet. I show my fluffy belly but it's a trap! if you pet it i will tear up your hand sleeping in the box give me some of your food give me some of your food give me some of your food meh, i don't want it missing until dinner time.",
      title: 'Idea Test',
      createdById: userUser.id,
      updatedById: userUser.id,
      categoryId: categoryTest.id,
      languageId: languageTest.id,
      statusId: lifeCycledSelected.id,
      authors: {
        connect: [
          {
            id: adminUser.id
          },
          {
            id: userUser.id
          }
        ]
      }
    }
  });

  const ideaConcurso = await prisma.idea.create({
    data: {
      description: 'test Idea!!!! contest',
      title: 'Idea Concurso',
      createdById: adminUser.id,
      updatedById: adminUser.id,
      categoryId: categoryTest.id,
      languageId: languageTest.id,
      statusId: lifeCycleInitial.id,
      authors: {
        connect: [
          {
            id: adminUser.id
          }
        ]
      }
    }
  });

  const ideaContestRelation = await prisma.ideaToContest.create({
    data: {
      ideaId: ideaConcurso.id,
      contestId: contest.id
    }
  });

  await createKarma();

  const widgets = await prisma.widget.createMany({
    data: [
      {
        name: 'HTML',
        label: 'HTML'
      },
      {
        name: 'slideVideo',
        label: 'slideVideo'
      },
      {
        name: 'Last Ideas',
        label: 'lastIdeas'
      },
      {
        name: 'Carrousel',
        label: 'Carrousel'
      },
      {
        name: 'Contadores',
        label: 'Contadores'
      },
      {
        name: 'Ranking',
        label: 'Ranking'
      },
      {
        name: 'Idea Implantada',
        label: 'ideaimplantada'
      },
      {
        name: 'Html full width',
        label: 'htmlfullwidth'
      },
      {
        name: 'Featured Ideas',
        label: 'spotlight'
      },
      {
        name: 'Contests',
        label: 'contests'
      },
      {
        name: 'Cards',
        label: 'cards'
      }
    ]
  });

  const homePageCMS = await prisma.page.create({
    data: {
      title: 'Home',
      type: 'PAGE',
      path: '/'
    }
  });

  const pageIdeation = await prisma.page.create({
    data: {
      title: 'Ideations',
      type: 'PAGE',
      path: 'ideation',
      menu: true
    }
  });

  const coutriesAll = await prisma.countries.createMany({
    data: countries,
    skipDuplicates: true
  });

  await prisma.$transaction(async (tx) => {
    // Crear expertForm "Tech"
    const techForm = await tx.expertForm.create({
      data: { type: ExpertFormType.TECH, name: 'Evaluación técnica' }
    });

    // Crear expertFormQuestion para "Alineamiento estratégico" en el form "Tech"
    const strategyAlign = await tx.expertFormQuestion.create({
      data: {
        name: 'Alineamiento estratégico',
        weight: 50,
        formId: techForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });

    // Crear expertFormQuestion para "Satisfacción empleados" en el form "Tech"
    const employeeSatisfaction = await tx.expertFormQuestion.create({
      data: {
        name: 'Satisfacción empleados',
        weight: 30,
        formId: techForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });

    // Crear expertFormQuestion para "Satisfacción clientes" en el form "Tech"
    const clientSatisfaction = await tx.expertFormQuestion.create({
      data: {
        name: 'Satisfacción clientes',
        weight: 20,
        formId: techForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
  });

  await prisma.$transaction(async (tx) => {
    const viabilityForm = await tx.expertForm.create({ data: { type: ExpertFormType.VIABILITY, name: 'Viability Questionnaire' } });
    const cost = await tx.expertFormQuestion.create({
      data: {
        name: 'Coste',
        weight: 1,
        formId: viabilityForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
    const term = await tx.expertFormQuestion.create({
      data: {
        name: 'Plazo',
        weight: 1,
        formId: viabilityForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
    const benefit = await tx.expertFormQuestion.create({
      data: {
        name: 'Beneficio',
        weight: 1,
        formId: viabilityForm.id,
        fields: {
          createMany: {
            data: [
              { name: 'Alta', weight: 2 },
              { name: 'Media', weight: 1 },
              { name: 'Baja', weight: 0 },
              { name: 'Invalida la idea', weight: -1 }
            ]
          }
        }
      }
    });
  });

  const notificationWithoutActivity = await prisma.notification.create({
    data: {
      code: 'NotificationWithoutActivity',
      name: 'Sin actividad mensual',
      oneTimeNotification: false,
      info: {
        create: {
          defaultLink: '/',
          languageId: languageTestEs.id,
          defaultSubject: 'Sin actividad mensual',
          defaultText: 'Tu informe mensual ha sido generado y enviado a tu email',
          defaultEmailText: `<div bgcolor="#f0f0f0" width="100%" style="margin:0;margin:0 auto!important;padding:0!important;height:100%!important;width:100%!important">
        <center style="width:100%;background:#f0f0f0;padding-top:20px;text-align:left">
        <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif"></div>
        <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">‌</div>
        <div style="max-width:600px;margin:auto">
        
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;background:transparent;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody>
        </tbody></table>
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td align="center" bgcolor="#ffffff">
        <img alt="" border="0" height="0" width="600" src="https://storage.googleapis.com/universe-2024/SGS%20BANNER%20NOTIFICACIONES-d6c6c4b0-179e-4e6a-8c1d-f1fddfac835a.PNG?GoogleAccessId=universe%40universe-414808.iam.gserviceaccount.com&Expires=1745945962&Signature=NJ%2FtDj%2BahlDEfgDwr624kwkd30ovHFZaQHkDB6eExpyfC8iOZBfzTCYMgd1a3koX4bY5aeel6bf0jPhnUl4WVbbk6O7Zlzpn2goxMIHllcbsdopLTCaGQCuZN8y%2FOBn1eY1t4%2BqNlPJ21PccPQpAkqMDOYn5%2Bqv25X5hsjas4r%2BbiAC49xenIj9nw%2FEE1axvnx72qvagJuLRURtGJUrQaMMtBPFiJspizSZiyQLT1z63kDuQQrsSPog87r8PHkvrssYSvFDyOoXYdLZfx5wrx7CUgKYyP5ahVF%2FmtCpTpVFWjqAEeh9t9unYnhejgEwwnABh5VMhZAj3MyW9zQCILA%3D%3D" style="width:100%;max-width:600px;height:auto;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:120%;color:#a2988d;margin:auto" class="CToWUd a6T" data-bit="iit" tabindex="0"><div class="a6S" dir="ltr" style="opacity: 0.01; left: 545px; top: 405.427px;"><div id=":19i" class="T-I J-J5-Ji aQv T-I-ax7 L3 a5q" role="button" tabindex="0" aria-label="Download attachment " jslog="91252; u014N:cOuCgd,Kr2w4b,xr6bB; 4:WyIjbXNnLWY6MTc4MTE5NDE5NDQyOTM2MDMxNyJd" data-tooltip-class="a1V" jsaction="JIbuQc:.CLIENT" data-tooltip="Download"><div class="akn"><div class="aSK J-J5-Ji aYr"></div></div></div></div>
        </td>
        </tr>
        <tr>
        <td bgcolor="#ffffff">
        <table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#000000">
        <p style="margin:0;margin-bottom:20px">
        ¡Hola %user!
        </p>
        
        <h1 style="margin:0 0 25px;font-family:inherit;font-size:26px;line-height:125%;color:#000000;font-weight:normal">Así fue la semana pasada  en Innova</h1>
        
        <h2 style="margin:0 0 20px;font-family:inherit;font-size:21px;line-height:100%;color:#000000;font-weight:normal">
        Esto es lo que está pasando en la comunidad
        </h2>
        <table style="table-layout:auto;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important;margin:0!important">
        <tbody>
        <tr style="font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        <td style="font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;padding:0 20px;vertical-align:middle">
        <img alt="trophy" border="0" height="30" src="https://ci3.googleusercontent.com/meips/ADKq_NYclQyDkkPizDAm0dUnNpSBLmJkmHLwpKLxNCP4v6uq9uWXbLiU5bbCRtjl8u9tKt6C-gGlfjzWpQrBzn2HSMzPPUfDXQniP2egN8JZ_yTXYCz-Gb8XlqHiaC0GCoiCIqOJW7Gknwr4Jg8Sng=s0-d-e1-ft#https://innova.bpd.com.do/assets/accounts/bancopopular/mailer/icons/icon_lightbulb.png" width="30" class="CToWUd" data-bit="iit">
        </td>
        <td style="font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;padding-top:25px">
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Se han compartido %ideas ideas en la comunidad
        </p>
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Se han emitido %votes votos en las ideas
        </p>
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Se han publicado %comments comentarios en la comunidad
        </p>
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Los expertos han procesado %evaluations ideas
        </p>
        <p style="margin:0">
        <a href="%server/ideas" style="color:#000000;text-decoration:underline" target="_blank">Entra a visitar las ideas más recientes</a>
        </p>
        </td>
        </tr>
        </tbody>
        </table>
        <hr style="background-color:#f0f0f0;height:1px;border:0;margin:20px 0">
        <h2 style="margin:0 0 20px;font-family:inherit;font-size:21px;line-height:100%;color:#FF6600;font-weight:normal">
          ¡Uy! Esta semana se ha ido sin ideas, ¡contamos contigo para la próxima!
        </h2>
        <ul style="list-style:circle;padding-left:40px">
        Sabemos que no siempre estamos creativos, pero incluso las iddeas más sencillas contribuyen, al igual que tus comentarios en las iddeas de otros usuarios. ¡Anímate a participar!
        </ul>
        
        </td>
        </tr>
        <tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="table-layout:auto;margin:auto;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td style="padding-bottom:20px">
        <a href="%server/ideas" style="background:#FF6600;" target="_blank" ><span style="margin:0;color:#fff;border:12px solid #FF6600;border-radius:3px;background:#FF6600;padding:0 20px;text-decoration:none!important;display:block!important">
        Quiero contribuir
        </span>
        </a>
        </td>
        </tr>
        </tbody></table>
        </td>
        </tr>
        <tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d">
        <p style="margin:0">Incluso una idea sencilla puede aportar algo nuevo. ¡Te escuchamos!</p>
        
        </td>
        </tr>
        <tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d">
        <p style="margin:0;padding:0 0 10px">¡Muchas gracias!<br>Un saludo del equipo de Innova</p>
        
        </td>
        </tr>
        </tbody></table>
        </td>
        </tr>
        <tr>
        <td bgcolor="#ffffff">
        <table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td align="center" bgcolor="#ffffff" style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d;text-align:center;border-top:1px solid #f0f0f0;padding:0;height:60px;background-color:#fff">
        <img alt="logo de Innova" border="0" height="0" width="300" src="https://universe-sgs-delta.vercel.app/_next/image?url=%2Fassets%2Fimages%2FUniverse_sgs%2Flogo-header.png&w=384&q=75" style="height:auto;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d;width:200px; margin:auto" class="CToWUd" data-bit="iit">
        </td>
        </tr>
        </tbody></table>
        </td>
        </tr>
        </tbody></table>
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td style="padding:40px 10px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:12px;line-height:140%;text-align:center;color:#000000">
        <p style="margin:0">
        <small>copyright © 2022. All Rights Reserved.</small>
        </p>
        </td>
        <td style="padding:40px 10px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:12px;line-height:140%;text-align:center;color:#000000">
        <p style="margin:0">
        <small>Powered by ideas4all Innovation</small>
        </p>
        </td>
        </tr>
        </tbody></table>
        
        </div>
        </center>
        </div>`
        }
      }
    }
  });

  const NotificationMonth = await prisma.notification.create({
    data: {
      code: 'NotificationMonth',
      name: 'Notificacion con la actividad mensual para el usuario',
      oneTimeNotification: false,
      info: {
        create: {
          defaultLink: '/',
          languageId: languageTestEs.id,
          defaultSubject: 'Actividad mensual',
          defaultText: 'Tu informe mensual ha sido generado y enviado a tu email',
          defaultEmailText: `<div bgcolor="#f0f0f0" width="100%" style="margin:0;margin:0 auto!important;padding:0!important;height:100%!important;width:100%!important">
        <center style="width:100%;background:#f0f0f0;padding-top:20px;text-align:left">
        
        
        
        <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif"></div>
        <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">‌</div>
        <div style="max-width:600px;margin:auto">
        
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;background:transparent;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody>
        </tbody></table>
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td align="center" bgcolor="#ffffff">
        <img alt="" border="0" height="0" width="600" src="https://storage.googleapis.com/universe-2024/SGS%20BANNER%20NOTIFICACIONES-d6c6c4b0-179e-4e6a-8c1d-f1fddfac835a.PNG?GoogleAccessId=universe%40universe-414808.iam.gserviceaccount.com&Expires=1745945962&Signature=NJ%2FtDj%2BahlDEfgDwr624kwkd30ovHFZaQHkDB6eExpyfC8iOZBfzTCYMgd1a3koX4bY5aeel6bf0jPhnUl4WVbbk6O7Zlzpn2goxMIHllcbsdopLTCaGQCuZN8y%2FOBn1eY1t4%2BqNlPJ21PccPQpAkqMDOYn5%2Bqv25X5hsjas4r%2BbiAC49xenIj9nw%2FEE1axvnx72qvagJuLRURtGJUrQaMMtBPFiJspizSZiyQLT1z63kDuQQrsSPog87r8PHkvrssYSvFDyOoXYdLZfx5wrx7CUgKYyP5ahVF%2FmtCpTpVFWjqAEeh9t9unYnhejgEwwnABh5VMhZAj3MyW9zQCILA%3D%3D" style="width:100%;max-width:600px;height:auto;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:120%;color:#a2988d;margin:auto" class="CToWUd a6T" data-bit="iit" tabindex="0"><div class="a6S" dir="ltr" style="opacity: 0.01; left: 545px; top: 405.427px;"><div id=":19i" class="T-I J-J5-Ji aQv T-I-ax7 L3 a5q" role="button" tabindex="0" aria-label="Download attachment " jslog="91252; u014N:cOuCgd,Kr2w4b,xr6bB; 4:WyIjbXNnLWY6MTc4MTE5NDE5NDQyOTM2MDMxNyJd" data-tooltip-class="a1V" jsaction="JIbuQc:.CLIENT" data-tooltip="Download"><div class="akn"><div class="aSK J-J5-Ji aYr"></div></div></div></div>
        </td>
        </tr>
        <tr>
        <td bgcolor="#ffffff">
        <table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#000000">
        <p style="margin:0;margin-bottom:20px">
        ¡Hola %user!
        </p>
        
        <h1 style="margin:0 0 25px;font-family:inherit;font-size:26px;line-height:125%;color:#000000;font-weight:normal">Así fue la semana pasada  en Innova</h1>
        
        <h2 style="margin:0 0 20px;font-family:inherit;font-size:21px;line-height:100%;color:#000000;font-weight:normal">
        Esto es lo que está pasando en la comunidad
        </h2>
        <table style="table-layout:auto;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important;margin:0!important">
        <tbody>
        <tr style="font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        <td style="font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;padding:0 20px;vertical-align:middle">
        <img alt="trophy" border="0" height="30" src="https://ci3.googleusercontent.com/meips/ADKq_NYclQyDkkPizDAm0dUnNpSBLmJkmHLwpKLxNCP4v6uq9uWXbLiU5bbCRtjl8u9tKt6C-gGlfjzWpQrBzn2HSMzPPUfDXQniP2egN8JZ_yTXYCz-Gb8XlqHiaC0GCoiCIqOJW7Gknwr4Jg8Sng=s0-d-e1-ft#https://innova.bpd.com.do/assets/accounts/bancopopular/mailer/icons/icon_lightbulb.png" width="30" class="CToWUd" data-bit="iit">
        </td>
        <td style="font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;padding-top:25px">
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Se han compartido %ideas ideas en la comunidad
        </p>
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Se han emitido %votes votos en las ideas
        </p>
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Se han publicado %comments comentarios en la comunidad
        </p>
        <p style="margin:0;color:#FF6600;font-weight:700;margin:5px 0;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif">
        Los expertos han procesado %evaluations ideas
        </p>
        <p style="margin:0">
        <a href="%server/ideas" style="color:#000000;text-decoration:underline" target="_blank">Entra a visitar las ideas más recientes</a>
        </p>
        </td>
        </tr>
        </tbody>
        </table>
        <hr style="background-color:#f0f0f0;height:1px;border:0;margin:20px 0">
        <h2 style="margin:0 0 20px;font-family:inherit;font-size:21px;line-height:100%;color:#000000;font-weight:normal">
        Aquí tienes el resumen de tu actividad de la anterior semana 
        </h2>
        <ul style="list-style:circle;padding-left:40px">
        <li style="margin:0 0 5px 0">
        Has compartido
        <span style="margin:0;color:#FF6600;font-weight:700;margin:5px 0">%ideaToUser idea nueva</span>
        </li>
        <li style="margin:0 0 5px 0">
        Has sumado
        <span style="margin:0;color:#FF6600;font-weight:700;margin:5px 0">%karmaToUser puntos</span>
        </li>
        <li style="margin:0 0 5px 0">
        Has realizado
        <span style="margin:0;color:#FF6600;font-weight:700;margin:5px 0">%votedToUser votos, %commentToUser comentarios</span>
        </li>
        <li style="margin:0 0 5px 0">
        Tus ideas han recibido
        <span style="margin:0;color:#FF6600;font-weight:700;margin:5px 0">
        %voteReceived votos, %commentReceived comentarios
        </span>
        </li>
        </ul>
        
        </td>
        </tr>
        <tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="table-layout:auto;margin:auto;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td style="padding-bottom:20px">
        <a href="%server/ideas" style="background:#FF6600;" target="_blank" ><span style="margin:0;color:#fff;border:12px solid #FF6600;border-radius:3px;background:#FF6600;padding:0 20px;text-decoration:none!important;display:block!important">
        Quiero contribuir
        </span>
        </a>
        </td>
        </tr>
        </tbody></table>
        </td>
        </tr>
        <tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d">
        <p style="margin:0">Incluso una idea sencilla puede aportar algo nuevo. ¡Te escuchamos!</p>
        
        </td>
        </tr>
        <tr>
        <td style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d">
        <p style="margin:0;padding:0 0 10px">¡Muchas gracias!<br>Un saludo del equipo de Innova</p>
        
        </td>
        </tr>
        </tbody></table>
        </td>
        </tr>
        <tr>
        <td bgcolor="#ffffff">
        <table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td align="center" bgcolor="#ffffff" style="padding:20px 40px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d;text-align:center;border-top:1px solid #f0f0f0;padding:0;height:60px;background-color:#fff">
        <img alt="logo de Innova" border="0" height="0" width="300" src="https://universe-sgs-delta.vercel.app/_next/image?url=%2Fassets%2Fimages%2FUniverse_sgs%2Flogo-header.png&w=384&q=75" style="height:auto;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:15px;line-height:140%;color:#a2988d;width:200px; margin:auto" class="CToWUd" data-bit="iit">
        </td>
        </tr>
        </tbody></table>
        </td>
        </tr>
        </tbody></table>
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
        <tbody><tr>
        <td style="padding:40px 10px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:12px;line-height:140%;text-align:center;color:#000000">
        <p style="margin:0">
        <small>copyright © 2022. All Rights Reserved.</small>
        </p>
        </td>
        <td style="padding:40px 10px;font-family:&quot;NeoSansStd&quot;,Helvetica,Arial,sans-serif;font-size:12px;line-height:140%;text-align:center;color:#000000">
        <p style="margin:0">
        <small>Powered by ideas4all Innovation</small>
        </p>
        </td>
        </tr>
        </tbody></table>
        
        </div>
        </center>
        </div>`
        }
      }
    }
  });

  const NotificationExpertWeekly = await prisma.notification.create({
    data: {
      code: 'ExpertWeekly',
      name: 'Notificación semanal para expertos',
      oneTimeNotification: false,
      info: {
        create: {
          defaultLink: '/',
          languageId: languageTestEs.id,
          defaultText: 'Tu informe semanal de expertos ha sido generado y enviado a tu email',
          defaultSubject: 'Informe de experto semanal',
          defaultEmailText: `
        <div bgcolor="#f0f0f0" width="100%" style="margin:0;margin:0 auto!important;padding:0!important;height:100%!important;width:100%!important">
<center style="width:100%;background:#f0f0f0;padding-top:20px;text-align:left">

<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;font-family:&quot;Roboto&quot;,Arial,sans-serif"></div>
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;font-family:&quot;Roboto&quot;,Arial,sans-serif">‌;</div>
<div style="max-width:600px;margin:auto">

<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;background:transparent;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
<tbody><tr>
<td style="padding:15px 0;text-align:center">
<img alt="logo de Innova" border="0" height="0" width="300" src="https://ci3.googleusercontent.com/meips/ADKq_NbqV2GtURZ9ul_QW91_2AuZf9XeMu4cAzXPyGgH2EUn5Yq4eFZ4KygK942eDclM2-NTtSyPuucoBVMfhj0odoUwziLxdBVJ2wKBihTKERKiusKMKTJ5mjMGUDS7hPeJbSw0f1C9SNjs65VGK455lNf6VjQOCPiU7bFamjRc9VfzQg=s0-d-e1-ft#https://innova.rtve.es/assets/accounts/rtve/mailer/logo.png?digest=ec2c808d07e48a8b1fffc88306ec999f4f9b19b1" style="height:auto;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:15px;line-height:140%;color:#302f2e;width:230px" class="CToWUd" data-bit="iit">
</td>
</tr>
</tbody></table>
<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
<tbody><tr>
<td align="center" bgcolor="#ffffff">
<img alt="" border="0" height="0" width="600" src="https://ci3.googleusercontent.com/meips/ADKq_NYN9lrF0-nJEJxEZkZVIsKlDcjXf3CbJQrqYOSG7VY16nbVo37lWfIcNv9bnoBuVWjskb_IbxRF9eoqK7UzzgFCBcgh1TrYjgphBTUabNfWZBvQ27_EgZC9goXG8RP2VhytPZY-xxV8835LVtGOWZl753c4nYqvyV-eSjPulhYKGpkD=s0-d-e1-ft#https://innova.rtve.es/assets/accounts/rtve/mailer/header.png?digest=ec2c808d07e48a8b1fffc88306ec999f4f9b19b1" style="width:100%;max-width:600px;height:auto;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:15px;line-height:120%;color:#302f2e;margin:auto" class="CToWUd a6T" data-bit="iit" tabindex="0"><div class="a6S" dir="ltr" style="opacity: 0.01; left: 545px; top: 1148.65px;"><div id=":ow" class="T-I J-J5-Ji aQv T-I-ax7 L3 a5q" role="button" tabindex="0" aria-label="Download attachment " jslog="91252; u014N:cOuCgd,Kr2w4b,xr6bB; 4:WyIjbXNnLWY6MTc4ODc5ODQwMzU1MzE4NDMwOCJd; 43:WyJpbWFnZS9qcGVnIl0." data-tooltip-class="a1V" jsaction="JIbuQc:.CLIENT" data-tooltip="Download"><div class="akn"><div class="aSK J-J5-Ji aYr"></div></div></div></div>
</td>
</tr>
<tr>
<td bgcolor="#ffffff">
<table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
<tbody><tr>
<td style="padding:20px 40px;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:15px;line-height:140%;color:#302f2e">
<p style="margin:0;margin-bottom:20px">
¡Hola experto!
</p>

<h1 style="margin:0 0 25px;font-family:inherit;font-size:26px;line-height:125%;color:#000;font-weight:normal">Esta es la actividad en tus ámbitos de la semana pasada.</h1>

<h2 style="margin:0 0 20px;font-family:inherit;font-size:21px;line-height:100%;color:#000;font-weight:normal">En tus categorías</h2>
<ul style="list-style:none;padding-left:30px">
<li style="margin-bottom:5px">
<span style="margin:0;color:#737578;font-weight:700;font-size:20px;margin-right:3px">%expertCategoryIdeas</span>
 ideas nuevas.
</li>
<li style="margin-bottom:5px">
<span style="margin:0;color:#737578;font-weight:700;font-size:20px;margin-right:3px">%expertCategoryComments</span>
 comentarios nuevos en ideas.
</li>
<li style="margin-bottom:5px">
<span style="margin:0;color:#737578;font-weight:700;font-size:20px;margin-right:3px">%expertCategoryvotes</span>
 votos nuevos en ideas.
</li>
</ul>
<hr style="background-color:#f0f0f0;height:1px;border:0;margin:20px 0">

<h2 style="margin:0 0 20px;font-family:inherit;font-size:21px;line-height:100%;color:#000;font-weight:normal">En tus retos</h2>
<ul style="list-style:none;padding-left:30px">
<li style="margin-bottom:5px">
<span style="margin:0;color:#737578;font-weight:700;font-size:20px;margin-right:3px">%expertContestIdeas</span>
 ideas nuevas.
</li>
<li style="margin-bottom:5px">
<span style="margin:0;color:#737578;font-weight:700;font-size:20px;margin-right:3px">%expertContestComments</span>
 comentarios nuevos en ideas.
</li>
<li style="margin-bottom:5px">
<span style="margin:0;color:#737578;font-weight:700;font-size:20px;margin-right:3px">%expertContestvotes</span>
 votos nuevos en ideas.
</li>
</ul>
</td>
</tr>
<tr>
<td style="padding:20px 40px;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:15px;line-height:140%;color:#302f2e">
<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="table-layout:auto;margin:auto;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
<tbody><tr>
<td style="padding-bottom:20px">
<a href="%server/admin/expert-area" style="color:#ff8000;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:13px;line-height:110%;text-align:center;text-decoration:none;display:block;border-radius:3px;font-weight:bold;height:14px;text-decoration:none!important;background:#ff8000!important" target="_blank" data-saferedirecturl="https://www.google.com/url?q=https://click.pstmrk.it/3s/innova.rtve.es%252Fexperts_area%253Futm_campaign%253DExpertMailer%252Bnotify_last_activities_by_ambits%2526utm_content%253Dcall_to_action%2526utm_medium%253Demail%2526utm_source%253DExpertMailer.notify_last_activities_by_ambits%2526utm_term%253D20240122/HKs7/AtOyAQ/AQ/8974bcec-a12c-4291-a9f2-1fc18383423a/1/K9WZouhJ1D&amp;source=gmail&amp;ust=1706017498768000&amp;usg=AOvVaw1jeiMf5pdcxJpWEYKsIN6J"><span style="margin:0;color:#fff;border:12px solid #ff8000;border-radius:3px;background:#ff8000;padding:0 20px;text-decoration:none!important;display:block!important">
Ir a mi Área de Experto
</span>
</a>
</td>
</tr>
</tbody></table>
</td>
</tr>
<tr>
<td style="padding:20px 40px;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:15px;line-height:140%;color:#302f2e">
<p style="margin:0;padding:0 0 10px">Un saludo del equipo de Innova</p>

</td>
</tr>
</tbody></table>
</td>
</tr>
<tr>
<td bgcolor="#ffffff">
<table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
<tbody><tr>
<td align="center" bgcolor="#ffffff" style="padding:20px 40px;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:15px;line-height:140%;color:#302f2e;text-align:center;border-top:1px solid #f0f0f0;padding:0;height:60px;background-color:#fff">
<img alt="logo de Innova" border="0" height="0" width="600" src="https://ci3.googleusercontent.com/meips/ADKq_NbvprUyg_5yAl-LVYpywbphWPCya1J2PkgFyMDt_ROygg_wb4BzlotCsFQnqFfyd_h5nltfEM4C8KeFoucbqyIdJ3iiMkGmuNIgi--H3zox1OdviLL8I8GyGRS7N5HaVJrTn2hiaZLs1xMzf6E8Ltt0Q9oGguqJtVg3GSgmfre7cQES=s0-d-e1-ft#https://innova.rtve.es/assets/accounts/rtve/mailer/footer.png?digest=ec2c808d07e48a8b1fffc88306ec999f4f9b19b1" style="width:100%;height:auto;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:15px;line-height:120%;color:#302f2e;margin:auto" class="CToWUd" data-bit="iit">
</td>
</tr>
</tbody></table>
</td>
</tr>
</tbody></table>
<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="max-width:600px;border-spacing:0!important;border-collapse:collapse!important;table-layout:fixed!important;margin:0 auto!important">
<tbody><tr>
<td style="padding:40px 10px;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:12px;line-height:140%;text-align:center;color:#737578">
<p style="margin:0">
<small>copyright © 2024. All Rights Reserved.</small>
</p>
</td>
<td style="padding:40px 10px;font-family:&quot;Roboto&quot;,Arial,sans-serif;font-size:12px;line-height:140%;text-align:center;color:#737578">
<p style="margin:0">
<small>Powered by ideas4all Innovation</small>
</p>
</td>
</tr>
</tbody></table>

</div>


</center>
<img src="https://ci3.googleusercontent.com/meips/ADKq_NaOm-yt5n0JnLHWtjw5P2NRo_VZuOuPgwg-eeAa1EpzvzyD_79Cz6yfkQecr2Wk6nB_36IRMqknKfNOy2G6oVIszJdW7Sx-1VDeerBMO1DKQQLyakmPR6omUbb_fLU6qy0CuDkO3_dhSNVOn8xgBkrIsRGF3DAJ4az4aUwJ6kKbVB0NxIO5DBRB5ZicR-S0WF7xGHYiaqkStUoKBw-rLer7VHcy6qZBc8oDOai2YMcsWPaxqyF0HqJ7zAplcYNvjqEIYLyMDBmFNWtTolZRGusw2tXcz7XvWjiukFD-6AFVRhOVUFSYEts22cjMvng2ybMB5jReuWSWte2hXauC-CG8MwkIIDpB362m7-80T9MrEvGhe7Lo1KJqw17jSB3q1nlfaOZtn7CzR3cc0-J38UBqdyAhh-WlWb0okJ9SxkvA6_Zrq0heu4eLirxiwStEemParEc7CPar48pS6mkbFHqnxjLiGG31X8gGxsKdQ797yCIHPdvBde39EUBmp_fX5cQZ78MHe_w0QHp4q-gkHmEyNI3mr4u_AofVheorFD_1ZDnxWgTd-wC4M8O2MZ7x7oJi0B8Iix7VUkFplO-RWbHtV3lsMm9xkvCTP0sYwXAfaNui41QcXyMLCbfy53K4XCI7dF88sF1wTx7gaJm_ppM9PF9wdC37M7Pp1sS6nh6WTAwFVih410vnlemIsG_ZrUBVH6OunMtc17det5BxfE-sfhY_mhxc0VCYEo_2v3VivYvOPxVOwFpYDTMoCgjatuHVVvTJ1-jqHXqgDDZdHYKEmCaHhvS0rcD-1Uu1Dmh5e1uswDD0Kp6ELTfxGMfjZtvGcOw44IGQI1WXLo1OJ-DbGds1inNsdYJ5upI3xGA=s0-d-e1-ft#https://ea.pstmrk.it/open?m=v3_1.nrK1vJKmpTGEb3SpdMOSCQ.1MKGDGSE1mUwCjy2EucxTYxn9aeVqravNY6Vhe_3ikeoN8piVfeQekMie3rvtIK3pUqog0xONEDsngB7GmqJ7JcDf_w3Wk8Dae6xupvBX189-XDPwv4xY6UfNiti7Dp-OiScNJFe_B9t3h1UHypCmsqY9B1nf01lXp9SIycBi0jSRERHrgQsrwTnzQ91-CidWrOsBE4fduYmEhhWuBVWQes9xhjlXwItHKLQPqIsWG2GS4FbretGKhuy3OM8s58QgAaeMJcwv8JcIxbE0SIQXSF5PgUgxmYB1hZBDlmuCv9o5NSht5xI2yIjT4ISlKQBUWg4hZ35PGz6Z84J-aklrF9zX219-NUMQc0exZW9mB1BnI5OctbWJFep2R5FgiXs7K86vaFszerxK4KbI0b_oFzI30XyzhQBjhRM6H1Pdd5A0AK_BQYmY2Wv3U7D77REklt7IxLjOVNbViTOykvDhhMMr8KxrDmY5A0J6PFIZesRjK80BphrGOx3XporCypXPVAm7168agYF5bmOveFlPpZA_-RJyYvvX-AK6kY1xuztlos2nA4mjfbqGN1902cE" width="1" height="1" border="0" alt="" class="CToWUd" data-bit="iit"></div>`
        }
      }
    }
  });

  function generateEmailContent({
    title,
    body,
    secondBody,
    textUrl,
    url
  }: {
    title: string;
    secondBody?: string;
    body: string;
    textUrl: string;
    url: string;
  }) {
    const emailContent = `
    <div style="background-color: #f0f0f0; padding: 25px">
    <div class="email-container" style="max-width: 600px; margin: 20px auto; padding: 20px; background-color: #ffffff; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
                <td style="text-align: center; padding: 15px;">
                    <img src="https://storage.googleapis.com/universe-2024/acronimo_nombre3l.png?GoogleAccessId=universe%40universe-414808.iam.gserviceaccount.com&Expires=1744197421&Signature=ZrbtVeaenCGEoaDXyyARII03cc5uF4Ax%2BPUKuEJbMzAAl6maAuQ3UIkHx6r3sgAtQch3w4%2FfoL3llb7ZWuSSI8MtLTWRV5UtuXlYoVFf6WRabojFFnchRV%2BCrWHBrirKBIQJU8f3ntZ7c7yQNapzgTCRP1lLAOnXtqcuVYIpmpVIhUoPDg3ZeR0yLx%2F7cMfldJNcGVRvsrpafqmoJ2HK0wyWM8b%2BI2pFCVYHVJ2%2FKFfDPaQtf4dOVJwPYIbp8sjByvcAz2qiZDuydlUlC9DazMmvm1rJklD8AC7GqtjKPJS3fZqCSQZ3HcGgaOZ2EVAvxy8sf2aWC%2FXFQULIPyrDrA%3D%3D" alt="logo de Comunidad de Innovación" style="width: 200px; height: auto; margin-bottom: 23px;">
                </td>
            </tr>
            <tr>
                <td style="padding: 20px 40px; text-align: center;">
                    <h1 style="font-size: 26px; color: #252e3d; margin: 0 0 25px;">${title}</h1>
                  ${body}
                </td>
            </tr>
            <tr>
                <td style="padding: 20px 40px; text-align: center;">
                    <a href=${url} style="background-color: #2A2465; color: #ffffff; padding: 10px 20px; border-radius: 3px; text-decoration: none; display: inline-block;">${textUrl}</a>
                    ${secondBody ?? ''}
                    </td>
            </tr>
            <tr>
                <td style="padding: 20px 40px; text-align: center; border-top: 1px solid #f0f0f0;">
                    <img src="https://storage.googleapis.com/universe-2024/acronimo_nombre3l.png?GoogleAccessId=universe%40universe-414808.iam.gserviceaccount.com&Expires=1744197421&Signature=ZrbtVeaenCGEoaDXyyARII03cc5uF4Ax%2BPUKuEJbMzAAl6maAuQ3UIkHx6r3sgAtQch3w4%2FfoL3llb7ZWuSSI8MtLTWRV5UtuXlYoVFf6WRabojFFnchRV%2BCrWHBrirKBIQJU8f3ntZ7c7yQNapzgTCRP1lLAOnXtqcuVYIpmpVIhUoPDg3ZeR0yLx%2F7cMfldJNcGVRvsrpafqmoJ2HK0wyWM8b%2BI2pFCVYHVJ2%2FKFfDPaQtf4dOVJwPYIbp8sjByvcAz2qiZDuydlUlC9DazMmvm1rJklD8AC7GqtjKPJS3fZqCSQZ3HcGgaOZ2EVAvxy8sf2aWC%2FXFQULIPyrDrA%3D%3D" alt="logo de Comunidad de Innovación" style="width: 200px; height: auto; margin: auto; margin-top: 73px; ">
                </td>
            </tr>
            <tr>
                <td style="text-align: center; padding: 40px 10px;">
                    <p><small>copyright © 2024. All Rights Reserved.</small></p>
                    <p><small>Powered by ideas4all Innovation</small></p>
                </td>
            </tr>
        </table>
    </div>
    </div>
  `;
    return emailContent;
  }
  //Tu idea "%title" ha pasado de "%secondTitle" a "${name}"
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

  const notificationNoticePriorToStartContest = await prisma.notification.create({
    data: {
      name: 'Reto programado: faltan dos días para que comience.',
      oneTimeNotification: false,
      code: 'NoticePriorToStartContest',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'El nuevo reto está a punto de comenzar',
            defaultText: 'El nuevo reto %title comenzará en dos días',
            defaultEmailText: generateEmailContent({
              title: '¡El nuevo reto está a punto de comenzar!',
              body: `<p>El nuevo reto <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> comenzará en dos días.</p>`,
              textUrl: 'Ver reto',
              url: '%server/contests/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'New Challenge Starting Soon',
            defaultText: 'The new challenge %title will start in two days',
            defaultEmailText: generateEmailContent({
              title: 'New Challenge Starting Soon!',
              body: `<p>The new challenge <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> will start in two days.</p>`,
              textUrl: 'View Challenge',
              url: '%server/contests/%id/view'
            })
          }
        ]
      }
    }
  });

  const notificationInitContest = await prisma.notification.create({
    data: {
      name: 'El reto ha iniciado',
      oneTimeNotification: false,
      code: 'ContestInit',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'El reto ha iniciado',
            defaultText: 'Participa en el nuevo reto %title',
            defaultEmailText: generateEmailContent({
              title: '¡El reto ha iniciado!',
              body: `<p>Ya puedes participar en el reto <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>. Descubre en qué consiste este nuevo reto y participa compartiendo tus ideas.</p>`,
              textUrl: 'Participar en el reto',
              url: '%server/contests/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Challenge Has Started',
            defaultText: 'Participate in the new challenge %title',
            defaultEmailText: generateEmailContent({
              title: 'The Challenge Has Started!',
              body: `<p>You can now participate in the challenge <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>. Find out what this new challenge involves and join by sharing your ideas.</p>`,
              textUrl: 'Participate in the Challenge',
              url: '%server/contests/%id/view'
            })
          }
        ]
      }
    }
  });

  const NotificationHalfOfTheParticipationPhaseContest = await prisma.notification.create({
    data: {
      name: '¿Participas ya en el reto?',
      oneTimeNotification: false,
      code: 'HalfOfTheParticipationPhaseContest',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: '¿Participas ya en el reto?',
            defaultText: 'Recuerda que aún puedes participar en el reto %title',
            defaultEmailText: generateEmailContent({
              title: 'Recuerda que aún puedes participar en el reto %title',
              body: `<p>El reto <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> sigue en marcha, por eso queremos recordarte que si aún no has participado todavía estás a tiempo de hacerlo. Pero si ya estás participando, recuerda que además puedes interactuar con las propuestas compartidas por otros usuarios.</p>`,
              textUrl: 'Acceder al reto',
              url: '%server/contests/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Are You Participating in the Challenge Yet?',
            defaultText: 'Remember that you can still participate in the challenge %title',
            defaultEmailText: generateEmailContent({
              title: 'Remember You Can Still Participate in the Challenge %title',
              body: `<p>The challenge <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> is ongoing, and we want to remind you that if you haven't participated yet, there is still time to do so. If you're already participating, remember that you can also interact with proposals shared by other users.</p>`,
              textUrl: 'Access the Challenge',
              url: '%server/contests/%id/view'
            })
          }
        ]
      }
    }
  });

  const NotificationInitVotingContest = await prisma.notification.create({
    data: {
      name: 'Vota por tus ideas favoritas del reto',
      oneTimeNotification: false,
      code: 'InitVotingContest',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Vota por tus ideas favoritas del reto',
            defaultText: 'Comienza la fase de votación del reto %title',
            defaultEmailText: generateEmailContent({
              title: '¡Comienza la fase de votación del reto %title!',
              body: `<p>El reto <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha entrado en la fase de votación de ideas. Durante esta fase del reto ya no se pueden aportar ideas nuevas, es una fase únicamente de votación. Todas las ideas que participan en el reto pueden ser votadas.</p>`,
              textUrl: 'Entrar y votar',
              url: '%server/contests/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Vote for Your Favorite Ideas in the Challenge',
            defaultText: 'The voting phase of the challenge %title has begun',
            defaultEmailText: generateEmailContent({
              title: 'The Voting Phase of the Challenge %title Has Begun!',
              body: `<p>The challenge <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has now entered the voting phase. During this phase, no new ideas can be submitted; it is solely for voting. All ideas participating in the challenge are eligible for votes.</p>`,
              textUrl: 'Enter and Vote',
              url: '%server/contests/%id/view'
            })
          }
        ]
      }
    }
  });

  const NotificationInitDeliberationInContest = await prisma.notification.create({
    data: {
      name: 'Comienza la fase de deliberación del reto',
      oneTimeNotification: false,
      code: 'InitDeliberationInContest',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Fase de deliberación del reto',
            defaultText: 'El Jurado está deliberando sobre el reto de %title',
            defaultEmailText: generateEmailContent({
              title: '¡El Jurado está deliberando sobre el reto de %title!',
              body: `<p>Te informamos que el Jurado ha comenzado a deliberar sobre las ideas finalistas del reto <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>. En breve anunciaremos su decisión.</p>`,
              textUrl: 'Ver ideas finalista',
              url: '%server/contests/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Deliberation Phase of the Challenge',
            defaultText: 'The jury is deliberating on the challenge %title',
            defaultEmailText: generateEmailContent({
              title: 'The Jury is Deliberating on the Challenge %title!',
              body: `<p>We are informing you that the jury has begun deliberating on the finalist ideas of the challenge <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>. We will announce their decision shortly.</p>`,
              textUrl: 'View Finalist Ideas',
              url: '%server/contests/%id/view'
            })
          }
        ]
      }
    }
  });

  const AdvanceNoticeAtTheEndOfTheContest = await prisma.notification.create({
    data: {
      name: 'Está a punto de terminar el reto',
      oneTimeNotification: false,
      code: 'AdvanceNoticeAtTheEndOfTheContest',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'El reto está a punto de finalizar',
            defaultText: 'El reto %title está a punto de finalizar',
            defaultEmailText: generateEmailContent({
              title: '¡El reto está a punto de finalizar!',
              body: `<p>Ya no queda nada para que el reto <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> finalice, así que entra y participa. Cuando finalice permanece muy atento para conocer al ganador o ganadores.</p>`,
              textUrl: 'Acceder al reto',
              url: '%server/contests/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'The Challenge is About to End',
            defaultText: 'The challenge %title is about to end',
            defaultEmailText: generateEmailContent({
              title: 'The Challenge is About to End!',
              body: `<p>There’s little time left before the challenge <a href="%server/contests/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ends, so make sure to participate now. Stay alert to find out who the winners will be once it concludes.</p>`,
              textUrl: 'Access the Challenge',
              url: '%server/contests/%id/view'
            })
          }
        ]
      }
    }
  });

  const DateEndContest = await prisma.notification.create({
    data: {
      name: 'Reto finalizado',
      oneTimeNotification: false,
      code: 'DateEndContest',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Reto finalizado',
            defaultText: 'El reto %title ha terminado',
            defaultEmailText: generateEmailContent({
              title: 'El reto %title ha terminado',
              body: `<p>El reto de %title ha terminado. Queremos agradecerte tu participación y te invitamos a conocer todas las ideas que han participado.</p>`,
              textUrl: 'Ver ideas que han participado',
              url: '%server/contests/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/contests/%id/view',
            defaultSubject: 'Challenge Ended',
            defaultText: 'The challenge %title has ended',
            defaultEmailText: generateEmailContent({
              title: 'The Challenge %title Has Ended',
              body: `<p>The challenge %title has ended. We thank you for your participation and invite you to view all the ideas that were submitted.</p>`,
              textUrl: 'View Submitted Ideas',
              url: '%server/contests/%id/view'
            })
          }
        ]
      }
    }
  });

  const RelatedIdea = await prisma.notification.create({
    data: {
      name: 'Un experto marca tu idea como similar',
      oneTimeNotification: false,
      code: 'RelatedIdea',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Un experto marca tu idea como similar',
            defaultText: 'Hay una idea muy similar a la tuya ¡Descúbrela!',
            defaultEmailText: generateEmailContent({
              title: 'Hay una idea muy similar a la tuya ¡Descúbrela!',
              body: `<p>Un experto de la comunidad ha considerado que tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> tiene una temática muy similar a la <a href="%server/ideas/%secondid/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%secondTitle</a> y por tanto las ha marcado como ideas relacionadas. Esto significa que a partir de ahora al visitar cualquiera de las dos ideas, la otra se mostrará como relacionada. Entra y descubre esta idea similar a la tuya, puedes votarla, comentarla o contribuir a ella.</p>`,
              textUrl: 'Ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'An Expert Marks Your Idea as Similar',
            defaultText: 'There is an idea very similar to yours – Discover it!',
            defaultEmailText: generateEmailContent({
              title: 'There is an Idea Very Similar to Yours – Discover It!',
              body: `<p>An expert in the community has considered that your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> is thematically very similar to <a href="%server/ideas/%secondid/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%secondTitle</a> and has therefore marked them as related ideas. This means that from now on, visiting either of the two ideas will show the other as related. Enter and discover this idea similar to yours; you can vote on it, comment, or contribute to it.</p>`,
              textUrl: 'View My Idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const ReceiveCommentOnIdea = await prisma.notification.create({
    data: {
      name: 'Alguien ha comentado tu idea',
      oneTimeNotification: false,
      code: 'ReceiveCommentOnIdea',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Han comentado tu idea',
            defaultText: 'El usuario %user ha comentado tu idea %title',
            defaultEmailText: generateEmailContent({
              title: 'El usuario %user ha comentado tu idea %title',
              body: `<p>Descubre lo que el usuario %user ha dicho sobre tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> y considera responder a su comentario para enriquecer la discusión.</p>`,
              textUrl: 'Ver comentario',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Someone Has Commented on Your Idea',
            defaultText: 'User %user has commented on your idea %title',
            defaultEmailText: generateEmailContent({
              title: 'User %user has commented on your idea %title',
              body: `<p>Find out what user %user has said about your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> and consider responding to their comment to enrich the discussion.</p>`,
              textUrl: 'View Comment',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const IdeaDuplicate = await prisma.notification.create({
    data: {
      name: 'Un experto ha marcado tu idea como duplicada',
      oneTimeNotification: false,
      code: 'IdeaDuplicate',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Un experto ha marcado tu idea como duplicada',
            defaultText: 'Un experto ha marcado tu idea %title como duplicada',
            defaultEmailText: generateEmailContent({
              title: 'Un experto ha marcado tu idea como duplicada',
              body: `<p>Un experto de la comunidad ha marcado tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> como duplicada de otra idea compartida por otro usuario. La idea principal es esta: <a href="%server/ideas/%secondid/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%secondTitle</a>. Muchas veces varias personas tienen la misma idea, se llama creatividad paralela. En este caso tu idea no será borrada, simplemente será mostrada al resto de la comunidad como idea duplicada de la idea principal.</p>`,
              textUrl: 'Visita tu idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'An Expert Has Marked Your Idea as Duplicate',
            defaultText: 'An expert has marked your idea %title as duplicate',
            defaultEmailText: generateEmailContent({
              title: 'An Expert Has Marked Your Idea as Duplicate',
              body: `<p>An expert in the community has marked your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> as a duplicate of another idea shared by another user. The main idea is this: <a href="%server/ideas/%secondid/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%secondTitle</a>. Often several people have the same idea, known as parallel creativity. In this case, your idea will not be deleted but will be displayed to the community as a duplicate of the main idea.</p>`,
              textUrl: 'Visit Your Idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const CreateIdeaInRoom = await prisma.notification.create({
    data: {
      name: 'Gracias por tu idea en sala',
      oneTimeNotification: false,
      code: 'CreateIdeaInRoom',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Gracias por tu idea en sala',
            defaultText: 'Gracias por tu idea %title se ha guardado dentro de la sala',
            defaultEmailText: generateEmailContent({
              title: '¡Gracias por tu idea %title se ha guardado dentro de la sala!',
              body: `<p>Tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha sido recibida correctamente y en breve el experto de la categoría procederá a su evaluación. Mientras tanto, tu idea se mostrará en todos los listados generales, podrá recibir nuevos votos y comentarios, otros usuarios podrán construir sobre ella y tú podrás editarla en cualquier momento para mejorarla.</p>`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Thank You for Your Idea in the Room',
            defaultText: 'Thank you for your idea %title, it has been saved within the room',
            defaultEmailText: generateEmailContent({
              title: 'Thank You for Your Idea %title, It Has Been Saved Within the Room',
              body: `<p>Your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has been successfully received and will soon be evaluated by the category expert. In the meantime, your idea will be displayed in all general listings, can receive new votes and comments, other users can build upon it, and you can edit it at any time to improve it.</p>`,
              textUrl: 'View My Idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const ReceiveVoteOnIdea = await prisma.notification.create({
    data: {
      name: 'Voto en idea',
      oneTimeNotification: false,
      code: 'ReceiveVoteOnIdea',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Has recibido un voto en tu idea',
            defaultText: 'Has recibido un voto de %user en tu idea %title',
            defaultEmailText: generateEmailContent({
              title: 'Has recibido un voto de %user en tu idea %title',
              body: `<p>¡Felicidades! Has recibido un nuevo voto de %user en tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>. Esto podría ayudar a aumentar la visibilidad y el impacto de tu propuesta. ¡Consulta la idea y ve quién más está interactuando con ella!</p>`,
              textUrl: 'Quiero ver mi idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'You Have Received a Vote on Your Idea',
            defaultText: 'You have received a vote from %user on your idea %title',
            defaultEmailText: generateEmailContent({
              title: 'You Have Received a Vote from %user on Your Idea %title',
              body: `<p>Congratulations! You have received a new vote from %user on your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>. This could help increase the visibility and impact of your proposal. Check out the idea to see who else is interacting with it!</p>`,
              textUrl: 'View My Idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const RoomMembershipForYouAdded = await prisma.notification.create({
    data: {
      name: 'Solicitud para entrar a sala',
      oneTimeNotification: false,
      code: 'RequestToEnterTheRoom',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/rooms/%id/awaitingRequests',
            defaultSubject: 'Solicitud para entrar a sala',
            defaultText: 'El usuario %user ha solicitado entrar a la sala %title',
            defaultEmailText: generateEmailContent({
              title: 'Solicitud para entrar a sala',
              body: `<p>El usuario %user ha solicitado entrar a la sala <a href="%server/rooms/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>.</p>`,
              textUrl: 'Gestionar solicitudes',
              url: '%server/rooms/%id/awaitingRequests'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/rooms/%id/awaitingRequests',
            defaultSubject: 'Request to Enter Room',
            defaultText: 'User %user has requested to enter the room %title',
            defaultEmailText: generateEmailContent({
              title: 'Request to Enter Room',
              body: `<p>User %user has requested to enter the room <a href="%server/rooms/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>.</p>`,
              textUrl: 'Manage Requests',
              url: '%server/rooms/%id/awaitingRequests'
            })
          }
        ]
      }
    }
  });

  const RoomAccessRequestAdded = await prisma.notification.create({
    data: {
      name: 'Solicitud aceptada',
      oneTimeNotification: false,
      code: 'RoomAccessRequestAdded',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/rooms/%id/view',
            defaultSubject: '¡Puedes participar en la sala!',
            defaultText: '¡Puedes participar en la sala %title!',
            defaultEmailText: generateEmailContent({
              title: '¡Puedes participar en la sala!',
              body: `<p>¡Enhorabuena! Desde ahora, puedes participar en la sala <a href="%server/rooms/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>.</p>`,
              textUrl: 'Ver sala',
              url: '%server/rooms/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/rooms/%id/view',
            defaultSubject: 'You can now participate in the room!',
            defaultText: 'You can now participate in the room %title!',
            defaultEmailText: generateEmailContent({
              title: 'You can now participate in the room!',
              body: `<p>Congratulations! You can now participate in the room <a href="%server/rooms/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>.</p>`,
              textUrl: 'View room',
              url: '%server/rooms/%id/view'
            })
          }
        ]
      }
    }
  });

  const RoomAccessRequestRejected = await prisma.notification.create({
    data: {
      name: 'Solicitud Rechazada',
      oneTimeNotification: false,
      code: 'RoomAccessRequestRejected',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/rooms',
            defaultSubject: 'Solicitud para la sala rechazada',
            defaultText: 'Tu solicitud para entrar a la sala %title ha sido rechazada por un administrador.',
            defaultEmailText: generateEmailContent({
              title: 'Tu solicitud para entrar a la sala %title ha sido rechazada',
              body: `<p>Pero no te preocupes, puedes ver más salas <a href="%server/rooms" style="color: #2A2465; text-decoration: none; font-weight: bold;">Explorar salas</a>.</p>`,
              textUrl: 'Explorar salas',
              url: '%server/rooms'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/rooms',
            defaultSubject: 'Room application rejected',
            defaultText: 'Your request to join the room %title has been rejected by an administrator.',
            defaultEmailText: generateEmailContent({
              title: 'Your request to join the room %title has been rejected',
              body: `<p>However, do not worry, you can explore more rooms <a href="%server/rooms" style="color: #2A2465; text-decoration: none; font-weight: bold;">Explore rooms</a>.</p>`,
              textUrl: 'Explore rooms',
              url: '%server/rooms'
            })
          }
        ]
      }
    }
  });

  const AddedYouToARoom = await prisma.notification.create({
    data: {
      name: 'Añadido a una sala',
      oneTimeNotification: false,
      code: 'AddedYouToARoom',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/rooms/%id/view',
            defaultSubject: 'Perteneces a una nueva sala',
            defaultText: 'El usuario %user te ha añadido a la sala %title',
            defaultEmailText: generateEmailContent({
              title: '¡Ya puedes participar en la sala %title!',
              body: `<p>El usuario %user te ha añadido a la sala <a href="%server/rooms/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>.</p>`,
              textUrl: 'Ver sala',
              url: '%server/rooms/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/rooms/%id/view',
            defaultSubject: 'You belong in a new room',
            defaultText: 'User %user has added you to the room %title',
            defaultEmailText: generateEmailContent({
              title: 'You can now participate in the room %title!',
              body: `<p>User %user has added you to the room <a href="%server/rooms/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a>.</p>`,
              textUrl: 'View room',
              url: '%server/rooms/%id/view'
            })
          }
        ]
      }
    }
  });

  const ExpelledYouFromARoom = await prisma.notification.create({
    data: {
      name: 'Expulsado de una sala',
      oneTimeNotification: false,
      code: 'ExpelledYouFromARoom',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/rooms',
            defaultSubject: 'Expulsado de sala',
            defaultText: 'Has sido expulsado de la sala %title',
            defaultEmailText: generateEmailContent({
              title: 'Ya no eres miembro de esta sala',
              body: `<p>Has sido expulsado de la sala %title. <a href="%server/rooms" style="color: #2A2465; text-decoration: none; font-weight: bold;">Ver más salas</a></p>`,
              textUrl: 'Ver otras salas',
              url: '%server/rooms'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/rooms',
            defaultSubject: 'Expelled from Room',
            defaultText: 'You have been expelled from the room %title',
            defaultEmailText: generateEmailContent({
              title: 'You are no longer a member of this room',
              body: `<p>You have been expelled from the room %title. <a href="%server/rooms" style="color: #2A2465; text-decoration: none; font-weight: bold;">Explore more rooms</a></p>`,
              textUrl: 'Explore other rooms',
              url: '%server/rooms'
            })
          }
        ]
      }
    }
  });

  const IAbandonedRoom = await prisma.notification.create({
    data: {
      name: 'Un usuario ha abandonado la sala.',
      oneTimeNotification: false,
      code: 'IAbandonedRoom',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/rooms/%id/listUsers',
            defaultSubject: 'Usuario ha abandonado la sala',
            defaultText: 'El usuario %user ha abandonado la sala %title',
            defaultEmailText: generateEmailContent({
              title: 'Un usuario ha abandonado la sala',
              body: `<p>El usuario %user ha abandonado la sala <b>%title</b>.</p>`,
              textUrl: 'Ver lista de usuarios',
              url: '%server/rooms/%id/listUsers'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/rooms/%id/listUsers',
            defaultSubject: 'User Has Left the Room',
            defaultText: 'User %user has left the room %title',
            defaultEmailText: generateEmailContent({
              title: 'A User Has Left the Room',
              body: `<p>User %user has left the room <b>%title</b>.</p>`,
              textUrl: 'View User List',
              url: '%server/rooms/%id/listUsers'
            })
          }
        ]
      }
    }
  });

  const RegistrationConfirmation = await prisma.notification.create({
    data: {
      name: 'Confirmar mi cuenta',
      oneTimeNotification: false,
      code: 'RegistrationConfirmation',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas',
            defaultSubject: 'Confirmación de correo electrónico',
            defaultText: '¡Bienvenido! Ya puedes explorar ideas.',
            defaultEmailText: generateEmailContent({
              title: 'Bienvenido %user',
              body: `<p>Puedes confirmar tu cuenta pinchando en el siguiente enlace, es imprescindible para finalizar el proceso de registro:</p> <a href="%server/activate/%id" style="color: #2A2465; text-decoration: none; font-weight: bold;">Confirmar Email</a>`,
              textUrl: 'Confirmar Email',
              url: '%server/activate/%id'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas',
            defaultSubject: 'Email Confirmation',
            defaultText: 'Welcome! You can now explore ideas.',
            defaultEmailText: generateEmailContent({
              title: 'Welcome %user',
              body: `<p>Please confirm your account by clicking on the following link, which is essential to complete the registration process: <a href="%server/activate/%id" style="color: #2A2465; text-decoration: none; font-weight: bold;">Confirm Email</a></p>`,
              textUrl: 'Confirm Email',
              url: '%server/activate/%id'
            })
          }
        ]
      }
    }
  });
  const IdeaInContest = await prisma.notification.create({
    data: {
      name: 'Idea en Reto',
      oneTimeNotification: false,
      code: 'IdeaInContest',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Tu idea participa en el reto',
            defaultText: 'Tu idea %title participa en el reto %secondTitle',
            defaultEmailText: generateEmailContent({
              title: 'Ya participas en el reto %secondTitle',
              body: `<p>Tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> participa en el reto <b>%secondTitle</b>.</p>`,
              textUrl: 'Ver Idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Your Idea Participates in the Challenge',
            defaultText: 'Your idea %title is participating in the challenge %secondTitle',
            defaultEmailText: generateEmailContent({
              title: "You're Participating in the Challenge %secondTitle",
              body: `<p>Your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> is participating in the challenge <b>%secondTitle</b>.</p>`,
              textUrl: 'View Idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const FeaturedIdea = await prisma.notification.create({
    data: {
      name: 'Idea destacada',
      oneTimeNotification: false,
      code: 'FeaturedIdea',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: '¡Idea destacada!',
            defaultText:
              '¡Enhorabuena! Tu idea %title ha llamado la atención de la comunidad, y por eso ha sido destacada en su página principal.',
            defaultEmailText: generateEmailContent({
              title: '¡Enhorabuena!',
              body: `<p>Tu idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha llamado la atención de la comunidad, y por eso ha sido destacada en su página principal.</p>`,
              textUrl: 'Ver Idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Featured Idea!',
            defaultText:
              'Congratulations! Your idea %title has captured the community’s attention, and as a result, it has been featured on the homepage.',
            defaultEmailText: generateEmailContent({
              title: 'Congratulations!',
              body: `<p>Your idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has captured the community’s attention, and as a result, it has been featured on the homepage.</p>`,
              textUrl: 'View Idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const ReceiveContributionOnIdea = await prisma.notification.create({
    data: {
      name: 'Contribución recibida',
      oneTimeNotification: false,
      code: 'ReceiveContributionOnIdea',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Nueva contribución',
            defaultText:
              'El usuario %user ha sugerido una contribución a tu idea %title. Puedes aceptarla e incorporarla a tu idea o ignorarla.',
            defaultEmailText: generateEmailContent({
              title: 'El usuario <b>%user</b> ha sugerido una contribución a tu idea <b>%title</b>',
              body: `<p>Puedes aceptarla e incorporarla a tu idea o ignorarla.</p>`,
              textUrl: 'Aceptar o ignorar contribución',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'New Contribution',
            defaultText:
              'User %user has suggested a contribution to your idea %title. You can accept it and incorporate it into your idea, or ignore it.',
            defaultEmailText: generateEmailContent({
              title: 'User <b>%user</b> has suggested a contribution to your idea <b>%title</b>',
              body: `<p>You can accept it and incorporate it into your idea, or ignore it.</p>`,
              textUrl: 'Accept or Ignore Contribution',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const AcceptedContributionOnIdea = await prisma.notification.create({
    data: {
      name: 'Contribución Aceptada',
      oneTimeNotification: false,
      code: 'AcceptedContributionOnIdea',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Contribución Aceptada',
            defaultText: 'Tu contribución a la idea %title ha sido aceptada por el autor.',
            defaultEmailText: generateEmailContent({
              title: 'Contribución Aceptada',
              body: `<p>Tu contribución a la idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> ha sido aceptada por el autor.</p>`,
              textUrl: 'Ver Idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Contribution Accepted',
            defaultText: 'Your contribution to the idea %title has been accepted by the author.',
            defaultEmailText: generateEmailContent({
              title: 'Contribution Accepted',
              body: `<p>Your contribution to the idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> has been accepted by the author.</p>`,
              textUrl: 'View Idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const expertEvaluationScopeV = await prisma.notification.create({
    data: {
      name: 'Idea en tu area de experto',
      oneTimeNotification: false,
      code: 'expertEvaluationScope',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/admin/expert-area',
            defaultSubject: 'Nueva idea en tu ámbito de evaluación',
            defaultText: 'Nueva idea %title en tu ámbito de evaluación',
            defaultEmailText: generateEmailContent({
              title: '¡Nueva idea en tu ámbito de evaluación!',
              body: `<p>La idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> está en tu ámbito de evaluación.</p>`,
              textUrl: 'Ir a mi Área de Experto',
              url: '%server/admin/expert-area'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/admin/expert-area',
            defaultSubject: 'New Idea in Your Evaluation Scope',
            defaultText: 'New idea %title in your evaluation scope',
            defaultEmailText: generateEmailContent({
              title: 'New Idea in Your Evaluation Scope!',
              body: `<p>The idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a> is in your evaluation scope.</p>`,
              textUrl: 'Go to My Expert Area',
              url: '%server/admin/expert-area'
            })
          }
        ]
      }
    }
  });

  const expertChangeEvaluationScope = await prisma.notification.create({
    data: {
      name: 'Cambió de categoría',
      oneTimeNotification: false,
      code: 'expertChangeEvaluationScope',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/admin/expert-area',
            defaultSubject: 'Idea cambió de categoría',
            defaultText: 'Tienes una idea que ha sido reasignada desde %secondTitle a tu área de experto %title',
            defaultEmailText: generateEmailContent({
              title: 'Una idea cambió de categoría',
              body: `<p>Tienes una idea que ha sido reasignada desde <b>%secondTitle</b> a tu área de experto <b>%title</b>.</p>`,
              textUrl: 'Ir a mi Área de Experto',
              url: '%server/admin/expert-area'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/admin/expert-area',
            defaultSubject: 'Idea Changed Category',
            defaultText: 'You have an idea that has been reassigned from %secondTitle to your expert area %title',
            defaultEmailText: generateEmailContent({
              title: 'An Idea Changed Category',
              body: `<p>You have an idea that has been reassigned from <b>%secondTitle</b> to your expert area <b>%title</b>.</p>`,
              textUrl: 'Go to My Expert Area',
              url: '%server/admin/expert-area'
            })
          }
        ]
      }
    }
  });

  const InvitationToCoCreate = await prisma.notification.create({
    data: {
      name: 'Invitación a cocrear una idea',
      oneTimeNotification: false,
      code: 'InvitationToCo-create',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Invitación a cocrear una idea',
            defaultText: 'El usuario %user te ha invitado a co-editar la idea %title',
            defaultEmailText: generateEmailContent({
              title: 'Te han invitado a co-editar',
              body: `<p>El usuario <b>%user</b> te ha invitado a co-editar la idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a></p>`,
              textUrl: 'Co-editar la idea',
              url: '%server/ideas/%id/view'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/ideas/%id/view',
            defaultSubject: 'Invitation to Co-create an Idea',
            defaultText: 'User %user has invited you to co-edit the idea %title',
            defaultEmailText: generateEmailContent({
              title: "You've been invited to co-edit",
              body: `<p>User <b>%user</b> has invited you to co-edit the idea <a href="%server/ideas/%id/view" style="color: #2A2465; text-decoration: none; font-weight: bold;">%title</a></p>`,
              textUrl: 'Co-edit the idea',
              url: '%server/ideas/%id/view'
            })
          }
        ]
      }
    }
  });

  const ChangePassword = await prisma.notification.create({
    data: {
      name: 'Cambio de contraseña',
      oneTimeNotification: false,
      code: 'ChangePasswordToken',
      info: {
        create: [
          {
            languageId: languageTestEs.id,
            defaultLink: '/',
            defaultSubject: 'Cambio de contraseña',
            defaultText: 'Solicitud de cambio de contraseña',
            defaultEmailText: generateEmailContent({
              title: 'Hola %user!, Estas son las instrucciones de recuperación de contraseña',
              body: `<p>Alguien ha solicitado cambiar tu contraseña. Puedes realizar el cambio pinchando en el siguiente enlace:</p>`,
              textUrl: 'Cambiar contraseña',
              url: '%server/users/changePassword/%token/%id'
            })
          },
          {
            languageId: languageTest.id,
            defaultLink: '/',
            defaultSubject: 'Password Change',
            defaultText: 'Password change request',
            defaultEmailText: generateEmailContent({
              title: 'Hello %user!, Here are your password recovery instructions',
              body: `<p>Someone has requested to change your password. You can make the change by clicking on the following link:</p>`,
              textUrl: 'Change Password',
              url: '%server/users/changePassword/%token/%id'
            })
          }
        ]
      }
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
