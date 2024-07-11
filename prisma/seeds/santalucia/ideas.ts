/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */

import { PrismaClient, type Prisma } from '@prisma/client';
import ideas from '../data/santalucia/ideas.json';

export interface Welcome {
  id:                          number;
  user_id:                     number;
  category_id:                 number;
  title:                       string;
  thought_for:                 null;
  dedicated_to:                null;
  created_at:                  string;
  updated_at:                  string;
  deleted_at:                  null;
  version:                     number;
  parent_id:                   null;
  location_id:                 number;
  intellectual_rights_type_id: null;
  source:                      string;
  views_count:                 number;
  comments_count:              number;
  draft:                       null;
  language_id:                 number;
  votes_count:                 number;
  deleted_by:                  null;
  account_id:                  number;
  idea_label_id:               number | null;
  room_id:                     number |null;
  published_at:                string;
  revenue_cents:               number;
  status_id:                   number;
  status_changed_at:           string;
  concurso_id:                 null;
  concurso_status_changed_at:  null;
  concurso_status_id:          null;
  accounts_country_id:         number;
  accounts_location_id:        number;
  technical_score_average:     number;
  viability_score_average:     number;
  revenue_assigned:            boolean;
  body:                        string;
  body_text:                   string;
  delta:                       boolean;
  category_changed_at:         null;
  has_private_matches:         boolean;
  is_abuse_reported:           boolean;
  authors_count:               number;
  featured:                    boolean;
  zip_code_id:                 null;
  previous_information:        null;
  tag_list:                    null;
}

const prisma = new PrismaClient();

const userDeleted = [
  10352, 10782, 14862,
  14813, 15778, 11014,
  15281, 11124, 16535,
  12079, 15844
];

const ideasJson = ideas as Welcome[];

const createIdeaFormat: Prisma.IdeaCreateManyInput[] = ideasJson.map((i) => ({
  id: i.id.toString(),
  createdAt: new Date(i.created_at),
  updatedAt: new Date(i.updated_at),
  updatedById: userDeleted.includes(i.user_id) ? '10220' : i.user_id.toString(),
  createdById: userDeleted.includes(i.user_id) ? '10220' : i.user_id.toString(),
  categoryId: i.category_id.toString(),
  title: i.title ?? '',
  description: i.body ?? '',
  languageId: 'cly4vl2sy0000ve6szl19885h',
  statusId: i.status_id.toString(),
  totalVotes: i.votes_count ?? 0,
  totalComments: i.comments_count ?? 0,
  totalViews: i.views_count ?? 0,
  tagId: i.idea_label_id ? i.idea_label_id.toString() : null,
  reportDuplicate: false,
  featured: i.featured,
  roomId: i.room_id ? i.room_id.toString() : null,
  ROI: i.revenue_assigned ? i.revenue_cents.toString() : null,
  state: i.draft ? 'DRAFT' as const : i.deleted_at ? 'DELETED' : 'PUBLISHED',
  active: !i.draft && !i.deleted_at,
  type: 'IDEA'
}));

async function main() {
  const createIdea = await prisma.idea.createMany({
    data: createIdeaFormat
  });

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
