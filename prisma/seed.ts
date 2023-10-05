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
      identifier: 'create_update_user_extra_field',
      name: 'Create & update user extra fields'
    },
    {
      identifier: 'view_idea_extra_field',
      name: 'View idea extra field'
    }
  ];

  const admin = await prisma.role.create({
    data: {
      name: 'ADMIN',
      permissions: {
        create: adminPermissions
      }
    }
  });

  const user = await prisma.role.create({
    data: {
      name: 'USER'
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

  const cms = await prisma.role.create({
    data: {
      name: 'CMS'
    }
  });

  const expert = await prisma.role.create({
    data: {
      name: 'EXPERT'
    }
  });

  const backoffice = await prisma.role.create({
    data: {
      name: 'BACKOFFICE'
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

  const lifeCycleGroup = await prisma.lifeCycleGroup.create({
    data: {
      name: 'initials'
    }
  });

  const lifeCycleInitial = await prisma.lifeCycle.create({
    data: {
      name: 'received',
      order: 0,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroup.id
        }
      }
    }
  });

  const lifeCycledDelivered = await prisma.lifeCycle.create({
    data: {
      name: 'delivered',
      order: 1,
      LifeCycleGroup: {
        connect: {
          id: lifeCycleGroup.id
        }
      }
    }
  });

  const languageTest = await prisma.language.create({
    data: {
      name: 'English',
      abbreviation: 'EN',
      active: true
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
      statusId: lifeCycleInitial.id,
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
      statusId: lifeCycledDelivered.id,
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
      type: 'PAGE'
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
    const techForm = await tx.expertForm.create({ data: { type: ExpertFormType.TECH, name: 'Evaluación técnica' } });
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
