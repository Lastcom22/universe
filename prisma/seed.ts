/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ExpertFormType, PrismaClient } from '@prisma/client';
import karmaPoints from './data/karmaPoints.json';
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
        connect: permissionExpertAndUser.map(permission => ({ id: permission.id }))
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
        connect: permissionCms.map(permission => ({ id: permission.id }))
      }
    }
  });

  const expert = await prisma.role.create({
    data: {
      name: 'EXPERT',
      permissions: {
        connect: permissionExpertAndUser.map(permission => ({ id: permission.id }))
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
        connect: permissionBackOffice.map(permission => ({ id: permission.id }))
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
      name: 'Initial stage',
      order: 0
    }
  });

  const lifeCycleGroupRefined = await prisma.lifeCycleGroup.create({
    data: {
      name: 'Refined stage',
      order: 1
    }
  });

  const lifeCycleGroupFinal = await prisma.lifeCycleGroup.create({
    data: {
      name: 'Final stage',
      order: 2
    }
  });

  const lifeCycleGroupOutput = await prisma.lifeCycleGroup.create({
    data: {
      name: 'Output stage',
      order: 3
    }
  });

  const lifeCycleInitial = await prisma.lifeCycle.create({
    data: {
      name: 'received',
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
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/update',
          defaultSubject: 'Cambio de estado',
          defaultText: 'Tu idea %title cambio al estado: "received"',
          defaultEmailText: notificationsLifeCycle('received')
        }
      }
    }

  });

  const lifeCycledSelected = await prisma.lifeCycle.create({
    data: {
      name: 'selected',
      edit: true,
      comment: true,
      contribute: true,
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
      name: 'Notificación del estado selected',
      oneTimeNotification: false,
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/update',
          defaultSubject: 'Cambio de estado',
          defaultText: 'Tu idea %title cambio al estado: "selected"',
          defaultEmailText: notificationsLifeCycle('selected')
        }
      }
    }

  });

  const lifeCycledImprove = await prisma.lifeCycle.create({
    data: {
      name: 'to improve',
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
      name: 'Notificación del estado to improve',
      oneTimeNotification: false,
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/update',
          defaultSubject: 'Cambio de estado',
          defaultText: 'Tu idea %title cambio al estado: "to improve"',
          defaultEmailText: notificationsLifeCycle('to improve')
        }
      }
    }

  });

  const lifeCycledPlanned = await prisma.lifeCycle.create({
    data: {
      name: 'planned',
      order: 3,
      edit: false,
      comment: true,
      contribute: true,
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
      name: 'Notificación del estado planned',
      oneTimeNotification: false,
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/update',
          defaultSubject: 'Cambio de estado',
          defaultText: 'Tu idea %title cambio al estado: "planned"',
          defaultEmailText: notificationsLifeCycle('planned')
        }
      }
    }

  });

  const lifeCycledImplanted = await prisma.lifeCycle.create({
    data: {
      name: 'implanted',
      edit: true,
      comment: true,
      contribute: true,
      vote: true,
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
      name: 'Notificación del estado implanted',
      oneTimeNotification: false,
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/update',
          defaultSubject: 'Cambio de estado',
          defaultText: 'Tu idea %title cambio al estado: "implanted"',
          defaultEmailText: notificationsLifeCycle('implanted')
        }
      }
    }

  });

  const lifeCycledArchived = await prisma.lifeCycle.create({
    data: {
      name: 'archived',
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
      name: 'Notificación del estado archived',
      oneTimeNotification: false,
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/update',
          defaultSubject: 'Cambio de estado',
          defaultText: 'Tu idea %title cambio al estado: "archived"',
          defaultEmailText: notificationsLifeCycle('archived')
        }
      }
    }

  });

  const lifeCycledFuture = await prisma.lifeCycle.create({
    data: {
      name: 'to future',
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
      name: 'Notificación del estado Future',
      oneTimeNotification: false,
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/update',
          defaultSubject: 'Cambio de estado',
          defaultText: 'Tu idea %title cambio al estado: "Future"',
          defaultEmailText: notificationsLifeCycle('Future')
        }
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
      ideaInfo: {
        create: {
          languageId: languageTest.id,
          description:
            "Hide when guests come over lick arm hair for throw down all the stuff in the kitchen pooping rainbow while flying in a toasted bread costume in space. Claw your carpet in places everyone can see - why hide my amazing artistic clawing skills?. Lick the curtain just to be annoying flex claws on the human's belly and purr like a lawnmower but have secret plans why dog in house? i'm the sole ruler of this home and its inhabitants smelly, stupid dogs, inferior furballs time for night-hunt, human freakout and growl at dogs in my sleep mouse hell is other people. Destroy dog chase little red dot someday it will be mine! eat all the power cords so lick human with sandpaper tongue munch on tasty moths vommit food and eat it again small kitty warm kitty little balls of fur. Funny little cat chirrup noise shaking upright tail when standing next to you eat half my food and ask for more. Bleghbleghvomit my furball really tie the room together run at 3am eat a rug and furry furry hairs everywhere oh no human coming lie on counter don't get off counter but howl on top of tall thing. Fish i must find my red catnip fishy fish tuxedo cats always looking dapper look at dog hiiiiiisssss yet jump on human and sleep on her all night long be long in the bed, purr in the morning and then give a bite to every human around for not waking up request food, purr loud scratch the walls, the floor, the windows, the humans. What the heck just happened, something feels fishy good morning sunshine hunt anything that moves, but if it fits, i sits i vomit in the bed in the middle of the night, and ask for petting stinky cat. Stuff and things lick arm hair. Kitty run to human with blood on mouth from frenzied attack on poor innocent mouse, don't i look cute? love to play with owner's hair tie yet hopped up on catnip, climb leg. Spill litter box, scratch at owner, destroy all furniture, especially couch. Nyan nyan goes the cat, scraaaaape scraaaape goes the walls when the cat murders them with its claws annoy the old grumpy cat, start a fight and then retreat to wash when i lose sleep on my human's head and find a way to fit in tiny box and leave hair everywhere. Lick master's hand at first then bite because im moody ptracy, so milk the cow try to hold own back foot to clean it but foot reflexively kicks you in face, go into a rage and bite own foot, hard meow meow pee in shoe, or roll over and sun my belly yet my water bowl is clean and freshly replenished, so i'll drink from the toilet. I show my fluffy belly but it's a trap! if you pet it i will tear up your hand sleeping in the box give me some of your food give me some of your food give me some of your food meh, i don't want it missing until dinner time.",
          title: 'Idea Test'
        }
      },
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
      ideaInfo: {
        create: {
          languageId: languageTest.id,
          description: '',
          title: 'Idea Concurso'
        }
      },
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
        name: 'Jumbotron',
        label: 'Jumbotron'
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
      },
      {
        name: 'Approved Ideas',
        label: 'approvedIdeas'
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
    data: [
      {
        name: 'Afghanistan',
        code: 'AF'
      },
      {
        name: 'Albania',
        code: 'AL'
      },
      {
        name: 'Algeria',
        code: 'DZ'
      },
      {
        name: 'Andorra',
        code: 'AD'
      },
      {
        name: 'Angola',
        code: 'AO'
      },
      {
        name: 'Antigua and Barbuda',
        code: 'AG'
      },
      {
        name: 'Argentina',
        code: 'AR'
      },
      {
        name: 'El Salvador',
        code: 'SV'
      },
      {
        name: 'España',
        code: 'ES'
      },
      {
        name: 'Portugal',
        code: 'PO'
      }
    ]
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
 

  function generateEmailContent(title: string, body: string, textUrl: string, url: string) {
    const emailContent = `
  <table style="max-width: 600px; margin: 0 auto; background-color: #e5e5e5; padding: 28px;">         <tr> 
  <td style="text-align: center;"> 
  <img src="https://www.ideas4allinnovation.es/wp-content/uploads/2023/09/cropped-Logo-ideas4all-Innovation-2048x562.png" alt="logo de Comunidad de Innovación" style="max-width: 150px;"> 
  </td> 
  </tr> 
  <tr>
  <td style="padding: 20px;">
  <h3 style="font-weight: bold; margin-bottom: 23px">${title}</h3>
  <p>${body}</p>
  </td> 
  </tr>         
  <tr>
  <td style="text-align: center; padding: 20px;">
  <a href="%server${url}" style="display: inline-block; background-color: #e7572c; color: #fff; padding: 10px 20px; text-decoration: none;">${textUrl}</a>
  </td>         
  </tr>   
  </table>      
  <table style="max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; margin-top: 20px;">
  <tr> 
  <td>             
  <img src="https://www.ideas4allinnovation.es/wp-content/uploads/2023/09/cropped-Logo-ideas4all-Innovation-2048x562.png" alt="logo de Comunidad de Innovación" style="max-width: 150px;">            
  </td>         
  </tr>     
  </table>
  `;
    return emailContent;
  }

  function notificationsLifeCycle(name: string) {
    const email = `
  <table style="max-width: 600px; margin: 0 auto; background-color: #e5e5e5; padding: 28px;">
  <tr> 
    <td style="text-align: center; padding: 20px;"> 
      <img src="https://www.ideas4allinnovation.es/wp-content/uploads/2023/09/cropped-Logo-ideas4all-Innovation-2048x562.png" alt="logo de Comunidad de Innovación" style="max-width: 150px;">
    </td> 
  </tr> 
  <tr>
    <td style="padding: 20px;">
      <h2 style="font-weight: bold; margin-bottom: 0.5em;">¡Hola %user!</h2>
      <h3>Tu idea "%title" ha pasado de "%secondTitle" a "${name}"</h3>
    </td>
  </tr>    
  <tr>
    <td style="padding: 20px;">
      <div style="display: flex;">
        <div style="margin-right: 20px;">
          <img src="%icon" alt="logo del estado" style="max-width: 150px;">
        </div>
        <div style="flex: 1;">
          <p>
            ¡Enhorabuena! Los expertos de la categoría consideran que tu
            idea "%title" es prometedora y por tanto, ideas4all ya se está
            fijando en ella de manera especial. Sin embargo, para que
            pueda seguir avanzando hasta su implantación es necesario
            que la refines un poco más. Cualquier minuto que dediques a
            mejorarla merece la pena y por eso te animamos a que lo
            hagas. Mientras tanto, podrá seguir recibiendo nuevos votos y
            comentarios.
          </p>
        </div>
      </div>
    </td>
  </tr>     
  <tr>
    <td style="padding: 20px;">
      <b>Comentario de experto:</b>
      <p>
        %comment
      </p>
    </td>
  </tr>   
  <tr>
    <td style="text-align: center; padding: 20px;">
      <a href="%server/ideas/%id/update" style="display: inline-block; background-color: #e7572c; color: #fff; padding: 10px 20px; text-decoration: none;">Quiero editar mi idea</a>
    </td>       
  </tr>
</table>

<table style="max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; margin-top: 20px;">
  <tr> 
    <td>             
      <img src="https://www.ideas4allinnovation.es/wp-content/uploads/2023/09/cropped-Logo-ideas4all-Innovation-2048x562.png" alt="logo de Comunidad de Innovación" style="max-width: 150px;">            
    </td>         
  </tr>     
</table>
  `;
  return email;
  }

  const notificationNoticePriorToStartContest = await prisma.notification.create({
    data: {
      name: 'Reto programado: %title faltan dos días para que comience',
      oneTimeNotification: false,
      code: 'NoticePriorToStartContest',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/contests/%id/view',
          defaultSubject: 'contest',
          defaultText: 'El nuevo reto %title comenzará en dos días',
          defaultEmailText: generateEmailContent(
            'El nuevo reto %title comenzará en dos días',
            'Te recordamos que el nuevo desafío %title de comenzará dentro de dos días. A partir de ese momento estará visible en la Comunidad y los usuarios podrán participar con sus ideas. Puedes modificar el contenido del desafío o ajustar sus condiciones antes de que comience.',
            'Ver reto',
            '/contests/%id/view'
          )
        }
      }
    }
  });

  const notificationInitContest = await prisma.notification.create({
    data: {
      name: 'Nuevo reto en….',
      oneTimeNotification: false,
      code: 'ContestInit',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/contests/%id/view',
          defaultSubject: 'contest',
          defaultText: 'Participa en el nuevo reto %title',
          defaultEmailText: generateEmailContent(
            'Participa en el nuevo reto %title',
            'Ya puedes participar en el reto %title de %user . Descubre en qué consiste este nuevo reto y participa compartiendo tus ideas.',
            'Participar en el reto',
            '/contests/%id/view'
          )
        }
      }
    }
  });

  const NotificationHalfOfTheParticipationPhaseContest = await prisma.notification.create({
    data: {
      name: '¿Participas ya en el reto: %title?',
      oneTimeNotification: false,
      code: 'HalfOfTheParticipationPhaseContest',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/contests/%id/view',
          defaultSubject: 'contest',
          defaultText: 'Recuerda que aún puedes participar en el reto %title',
          defaultEmailText: generateEmailContent(
            'Recuerda que aún puedes participar en el reto %title',
            'El reto %title sigue en marcha, por eso queremos recordarte que si aún no has participado todavía estás a tiempo de hacerlo. Pero si ya estás participando, recuerda que además puedes interactuar con las propuestas compartidas por otros usuarios.',
            'Acceder al reto',
            '/contests/%id/view'
          )
        }
      }
    }
  });
  const NotificationInitVotingContest = await prisma.notification.create({
    data: {
      name: 'Vota por tus ideas favoritas del reto de %title',
      oneTimeNotification: false,
      code: 'InitVotingContest',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/contests/%id/view',
          defaultSubject: 'contest',
          defaultText: 'Comienza la fase de votación del reto %title',
          defaultEmailText: generateEmailContent(
            'Comienza la fase de votación del reto %title',
            'El reto %title ha entrado en la fase de votación de ideas. Durante ésta fase del reto ya no se pueden aportar ideas nuevas, es una fase únicamente de votación. Todas las ideas que participan en el reto pueden ser votadas.',
            'Entrar y votar',
            '/contests/%id/view'
          )
        }
      }
    }
  });
  const NotificationInitDeliberationInContest = await prisma.notification.create({
    data: {
      name: 'Comienza la fase de deliberación del reto %title',
      oneTimeNotification: false,
      code: 'InitDeliberationInContest',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/contests/%id/view',
          defaultSubject: 'contest',
          defaultText: 'El Jurado está deliberando sobre el reto de %title',
          defaultEmailText: generateEmailContent(
            'El Jurado está deliberando sobre el reto de %title',
            'Te informamos que el Jurado ha comenzado a deliberar sobre las ideas finalistas del reto %title. En breve anunciaremos su decisión.',
            'Ver ideas finalista',
            '/contests/%id/view'
          )
        }
      }
    }
  });

  const AdvanceNoticeAtTheEndOfTheContest = await prisma.notification.create({
    data: {
      name: 'Está a punto de terminar el reto %title',
      oneTimeNotification: false,
      code: 'AdvanceNoticeAtTheEndOfTheContest',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/contests/%id/view',
          defaultSubject: 'contest',
          defaultText: 'El reto está a punto de finalizar',
          defaultEmailText: generateEmailContent(
            'El reto está a punto de finalizar',
            'Ya no queda nada para que el reto %title finalice, así que entra y participa. Cuando finalice permanece muy atento para conocer al ganador o ganadores',
            'Acceder al reto',
            '/contests/%id/view'
          )
        }
      }
    }
  });
  const DateEndContest = await prisma.notification.create({
    data: {
      name: 'Reto finalizado en',
      oneTimeNotification: false,
      code: 'DateEndContest',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/contests/%id/view',
          defaultSubject: 'contest',
          defaultText: 'El reto %title ha terminado',
          defaultEmailText: generateEmailContent(
            'El reto %title ha terminado',
            'El reto de %title ha terminado. Queremos agradecerte tu participación y te invitamos a conocer todas las ideas que han participado.',
            'Ver ideas que han participado',
            '/contests/%id/view'
          )
        }
      }
    }
  });

  const ChangeLifeCycleInIdea = await prisma.notification.create({
    data: {
      name: 'Un experto ha cambiado el estado de tu idea %title',
      oneTimeNotification: false,
      code: 'ChangeLifeCycleInIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Un experto ha cambiado el estado de tu idea %title',
          defaultEmailText: generateEmailContent(
            'Un experto ha cambiado el estado de tu idea %title',
            'texto personalizado',
            'texto pendiente',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const RelatedIdea = await prisma.notification.create({
    data: {
      name: 'Un experto marca tu idea %title como similar',
      oneTimeNotification: false,
      code: 'RelatedIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Hay una idea muy similar a la tuya ¡Descúbrela!',
          defaultEmailText: generateEmailContent(
            'Un experto marca tu idea %title como similar',
            'Un experto de la comunidad ha considerado que tu idea %title tiene una temática muy similar a la %secondTitle y por tanto las ha marcado como ideas relacionadas. Esto significa que a partir de ahora al visitar cualquiera de las dos ideas, la otra se mostrará como relacionada.mEntra y descubre esta idea similar a la tuya, puedes votarla, comentarla o contribuir a ella.',
            'Ver mi idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const ReceiveCommentOnIdea = await prisma.notification.create({
    data: {
      name: 'Alguien ha comentado tu idea',
      oneTimeNotification: false,
      code: 'ReceiveCommentOnIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'El usuario %user ha comentado tu idea %title',
          defaultEmailText: generateEmailContent(
            'El usuario %user ha comentado tu idea %title',
            'El usuario %user ha comentado tu idea %title',
            'Ver comentario',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const IdeaDuplicate = await prisma.notification.create({
    data: {
      name: 'Un experto ha marcado tu idea como duplicada',
      oneTimeNotification: false,
      code: 'IdeaDuplicate',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Un experto ha marcado tu idea %title como duplicada',
          defaultEmailText: generateEmailContent(
            'Un experto ha marcado tu idea %title como duplicada',
            'Un experto de la comunidad ha marcado tu idea %title como duplicada de otra idea compartida por otro usuario. La idea principal es esta: X. Muchas veces varias personas tienen la misma idea, se llama creatividad paralela. En este caso tu idea no será borrada, simplemente será mostrada al resto de la comunidad como idea duplicada de la idea principal.',
            'Visita tu idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });
  const CreateIdea = await prisma.notification.create({
    data: {
      name: 'Gracias por tu idea',
      oneTimeNotification: false,
      code: 'CreateIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Gracias por tu idea %title',
          defaultEmailText: generateEmailContent(
            'Gracias por tu idea %title',
            'Tu idea %title ha sido recibida correctamente y en breve el experto de la categoría procederá a su evaluación. Mientras tanto, tu idea se mostrará en todos los listados generales, podrá recibir nuevos votos y comentarios, otros usuarios podrán construir sobre ella y tú podrás editarla en cualquier momento para mejorarla.',
            'Quiero ver mi idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const CreateIdeaInRoom = await prisma.notification.create({
    data: {
      name: 'Gracias por tu idea en sala',
      oneTimeNotification: false,
      code: 'CreateIdeaInRoom',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Gracias por tu idea %title se ha guardado dentro de la sala',
          defaultEmailText: generateEmailContent(
            'Gracias por tu idea %title se ha guardado dentro de la sala',
            'Tu idea %title ha sido recibida correctamente y en breve el experto de la categoría procederá a su evaluación. Mientras tanto, tu idea se mostrará en todos los listados generales, podrá recibir nuevos votos y comentarios, otros usuarios podrán construir sobre ella y tú podrás editarla en cualquier momento para mejorarla.',
            'Quiero ver mi idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const ReceiveVoteOnIdea = await prisma.notification.create({
    data: {
      name: 'Voto en idea',
      oneTimeNotification: false,
      code: 'ReceiveVoteOnIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Has recibido un voto de %user en tu idea %title',
          defaultEmailText: generateEmailContent(
            'Has recibido un voto de %user en tu idea %title',
            'Has recibido un voto de %user en tu idea %title',
            'Quiero ver mi idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const RoomMembershipForYouAdded = await prisma.notification.create({
    data: {
      name: 'Solicitud para entrar a sala',
      oneTimeNotification: false,
      code: 'RequestToEnterTheRoom',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/rooms/%id/awaitingRequests',
          defaultSubject: 'room',
          defaultText: 'El usuario %user ha solicitado entrar a la sala %title',
          defaultEmailText: generateEmailContent(
            'El usuario %user ha solicitado entrar a la sala %title',
            'El usuario %user ha solicitado entrar a la sala %title',
            'Gestionar solicitudes',
            '/rooms/%id/awaitingRequests'
          )
        }
      }
    }
  });

  const RoomAccessRequestAdded = await prisma.notification.create({
    data: {
      name: 'Solicitud aceptada',
      oneTimeNotification: false,
      code: 'RoomAccessRequestAdded',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/rooms/%id/view',
          defaultSubject: 'room',
          defaultText: '¡Puedes participar en la sala %title!',
          defaultEmailText: generateEmailContent(
            '¡Puedes participar en la sala %title!',
            'Tu solicitud para entrar a la sala %title ha sido aceptada por el admin %user ya puedes paraticipar',
            'Ver sala',
            '/rooms/%id/view'
          )
        }
      }
    }
  });

  const RoomAccessRequestRejected = await prisma.notification.create({
    data: {
      name: 'Solicitud Rechazada',
      oneTimeNotification: false,
      code: 'RoomAccessRequestRejected',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/rooms',
          defaultSubject: 'room',
          defaultText: 'Tu solicitud para entrar a la sala %title ha sido rechazada por el admin ',
          defaultEmailText: generateEmailContent(
            'Tu solicitud para entrar a la sala %title ha sido rechazada por el admin ',
            'Tu solicitud para entrar a la sala %title ha sido rechazada por el admin',
            'Ver mas salas',
            '/rooms'
          )
        }
      }
    }
  });

  const AddedYouToARoom = await prisma.notification.create({
    data: {
      name: 'Añadido a una sala',
      oneTimeNotification: false,
      code: 'AddedYouToARoom',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/rooms/%id/view',
          defaultSubject: 'room',
          defaultText: 'EL usuario %user te ha añadido a la sala %title',
          defaultEmailText: generateEmailContent(
            'EL usuario %user te ha añadido a la sala %title',
            'EL usuario %user te ha añadido a la sala %title',
            'Ver sala',
            '/rooms/%id/view'
          )
        }
      }
    }
  });
  const ExpelledYouFromARoom = await prisma.notification.create({
    data: {
      name: 'Expulsado de una sala',
      oneTimeNotification: false,
      code: 'ExpelledYouFromARoom',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/rooms',
          defaultSubject: 'room',
          defaultText: 'has sido expuldado de la sala %title ',
          defaultEmailText: generateEmailContent(
            'has sido expuldado de la sala %title ',
            'has sido expuldado de la sala %title',
            'Ver mas salas',
            '/rooms'
          )
        }
      }
    }
  });
  const IAbandonedRoom = await prisma.notification.create({
    data: {
      name: 'han abandonado la sala',
      oneTimeNotification: false,
      code: 'IAbandonedRoom',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/rooms/%id/listUsers',
          defaultSubject: 'room',
          defaultText: 'El usuario %user ha abanadonado la sala %title ',
          defaultEmailText: generateEmailContent(
            'El usuario %user ha abanadonado la sala %title ',
            'El usuario %user ha abanadonado la sala %title',
            'Ver usuarios de la sala',
            '/rooms/%id/listUsers'
          )
        }
      }
    }
  });

  const RegistrationConfirmation = await prisma.notification.create({
    data: {
      name: 'Bienvenido',
      oneTimeNotification: false,
      code: 'RegistrationConfirmation',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/rooms/%id/listUsers',
          defaultSubject: 'user',
          defaultText: 'Tu email hacido confirmado',
          defaultEmailText: generateEmailContent(
            'Tu email hacido confirmado',
            'Puedes confirmar tu cuenta pinchando en el siguiente link, es imprescindible para finalizar el proceso de registro.',
            'Confirmar Email',
            '#'
          )
        }
      }
    }
  });
  const IdeaInContest = await prisma.notification.create({
    data: {
      name: 'idea en concurso',
      oneTimeNotification: false,
      code: 'IdeaInContest',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Tu idea %title participa en el reto %secondTitle',
          defaultEmailText: generateEmailContent(
            'Tu idea %title participa en el reto %secondTitle',
            'Tu idea %title participa en el reto %secondTitle',
            'Ver idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const FeaturedIdea = await prisma.notification.create({
    data: {
      name: 'idea destacada',
      oneTimeNotification: false,
      code: 'FeaturedIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText:
            '¡Enhorabuena! Tu idea %title ha llamado la atención de la comunidad, y por eso ha sido destacada en su página principal.',
          defaultEmailText: generateEmailContent(
            '¡Enhorabuena! Tu idea %title ha llamado la atención de la comunidad, y por eso ha sido destacada en su página principal.',
            '¡Enhorabuena! Tu idea %title ha llamado la atención de la comunidad, y por eso ha sido destacada en su página principal.',
            'Ver idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const ReceiveContributionOnIdea = await prisma.notification.create({
    data: {
      name: 'contribucion resivida',
      oneTimeNotification: false,
      code: 'ReceiveContributionOnIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText:
            'El usuario %user ha sugerido una contribución a tu idea %title. Puedes aceptarla e incorporarla a tu idea o ignorarla.',
          defaultEmailText: generateEmailContent(
            'El usuario %user ha sugerido una contribución a tu idea %title. Puedes aceptarla e incorporarla a tu idea o ignorarla.',
            'El usuario %user ha sugerido una contribución a tu idea %title. Puedes aceptarla e incorporarla a tu idea o ignorarla.',
            'Aceptar o ignorar contribución',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const AcceptedContributionOnIdea = await prisma.notification.create({
    data: {
      name: 'contribucion Aceptada',
      oneTimeNotification: false,
      code: 'AcceptedContributionOnIdea',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'idea',
          defaultText: 'Tu contribución a la idea %title ha sido aceptada por el autor.',
          defaultEmailText: generateEmailContent(
            'Tu contribución a la idea %title ha sido aceptada por el autor.',
            'Tu contribución a la idea %title ha sido aceptada por el autor.',
            'Ver idea',
            '/ideas/%id/view'
          )
        }
      }
    }
  });

  const expertEvaluationScopeV = await prisma.notification.create({
    data: {
      name: 'Idea en tu area de experto',
      oneTimeNotification: false,
      code: 'expertEvaluationScope',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/admin/expert-area',
          defaultSubject: 'category',
          defaultText: 'Nueva idea %title en tu ámbito de evaluación',
          defaultEmailText: generateEmailContent(
            'Nueva idea %title en tu ámbito de evaluación',
            'Nueva idea %title en tu ámbito de evaluación',
            'Ir a mi Área de Experto',
            '/admin/expert-area'
          )
        }
      }
    }
  });

  const expertChangeEvaluationScope = await prisma.notification.create({
    data: {
      name: 'Cambio de categoria',
      oneTimeNotification: false,
      code: 'expertChangeEvaluationScope',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/admin/expert-area',
          defaultSubject: 'category',
          defaultText: 'Tienes una aportación que ha sido reasignada desde %secondTitle a tu área de experto %title',
          defaultEmailText: generateEmailContent(
            'Tienes una aportación que ha sido reasignada desde %secondTitle a tu área de experto %title',
            'Tienes una aportación que ha sido reasignada desde %secondTitle a tu área de experto %title',
            'Ir a mi Área de Experto',
            '/admin/expert-area'
          )
        }
      }
    }
  });

  const InvitationToCoCreate = await prisma.notification.create({
    data: {
      name: 'Invitación a cocrear una idea',
      oneTimeNotification: false,
      code: 'InvitationToCo-create',
      info: {
        create: {
          languageId: languageTestEs.id,
          defaultLink: '/ideas/%id/view',
          defaultSubject: 'Invitación a cocrear una idea',
          defaultText: 'El usuario %user te ha invitado a co-editar la idea %title',
          defaultEmailText: generateEmailContent(
            'El usuario %user te ha invitado a co-editar la idea %title',
            'El usuario %user  te ha invitado a co-editar la idea %title. Ahora podrás trabajar en esta iniciativa como un autor más de la misma. Aporta valor y colabora en la construcción de esta idea junto a tus compañeros..',
            'Co-editar la idea',
            '/ideas/%id/view'
          )
        }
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
