/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createTRPCRouter, protectedOrPublicProcedure, protectedProcedure, publicProcedure } from '@/server/api/trpc';
import { isAuthorizedForCms } from '@/utils/permissions/cms';
import { PageTypes, ItemPageCollectionTypes, PageRepositoryItemType } from '@prisma/client';
import { z } from 'zod';

export const pageRouter = createTRPCRouter({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        path: z.string(),
        pageInfo: z
          .array(
            z.object({
              languageId: z.string(),
              info: z.object({
                name: z.string().optional(),
                description: z.string().optional()
              })
            })
          )
          .optional(),
        directoryId: z.string().optional(),
        menu: z.boolean().optional(),
        email: z.boolean().optional(),
        position: z.number().optional(),
        image: z.string().optional(),
        type: z.enum([PageTypes.PAGE, PageTypes.REPOSITORY, PageTypes.DIRECTORY, PageTypes.COLLECTION, PageTypes.SIMPLE])
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const page = {
        title: input.title,
        path: input.path,
        image: input.image,
        type: input.type,
        menu: input.menu,
        position: input.position,
        email: input.email,
        ...(input.directoryId
          ? {
              directory: {
                createMany: {
                  data: {
                    pageColletionId: input.directoryId
                  }
                }
              }
            }
          : {}),
        ...(input.pageInfo
          ? {
              pageInfo: {
                createMany: {
                  data: input.pageInfo.map((lang) => {
                    return {
                      languageId: lang.languageId,
                      name: lang.info.name || '',
                      description: lang.info.description || ''
                    };
                  })
                }
              }
            }
          : {})
      };
      return ctx.prisma.page.create({ data: page, include: { pageInfo: true, directory: true } });
    }),
  deletePage: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.$transaction(async (tx) => {
        const oldPage = await tx.page.findUnique({ where: { id: input.id } });
        if (!oldPage) return;

        await tx.page.update({
          data: {
            active: false
          },
          where: {
            id: input.id
          }
        });
      });
    }),

  UpdatePage: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        title: z.string(),
        path: z.string(),
        pageInfo: z
          .array(
            z.object({
              languageId: z.string(),
              info: z.object({
                name: z.string().optional(),
                description: z.string().optional()
              })
            })
          )
          .optional(),
        directoryId: z.string().optional(),
        deleteImage: z.boolean(),
        menu: z.boolean().optional(),
        email: z.boolean().optional(),
        position: z.number().optional(),
        image: z.string().optional(),
        type: z.enum([PageTypes.PAGE, PageTypes.REPOSITORY, PageTypes.DIRECTORY, PageTypes.COLLECTION, PageTypes.SIMPLE])
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const pageId = input.pageId;

      const updatedPage = {
        title: input.title,
        path: input.path,
        ...(input.deleteImage ? { image: null } : {}),
        ...(input.image ? { image: input.image } : {}),
        type: input.type,
        menu: input.menu,
        position: input.position,
        email: input.email,
        ...(input.pageInfo
          ? {
              pageInfo: {
                createMany: {
                  data: input.pageInfo.map((lang) => {
                    return {
                      languageId: lang.languageId,
                      name: lang.info.name || '',
                      description: lang.info.description || ''
                    };
                  })
                }
              }
            }
          : {})
      };

      return ctx.prisma.$transaction(async (tx) => {
        await tx.pageToLanguage.deleteMany({ where: { pageId: pageId } });

        if (input.directoryId) {
          const existingDirectory = await tx.directory.findFirst({
            where: {
              directoryId: pageId
            }
          });

          if (existingDirectory) {
            await tx.directory.update({
              where: {
                directoryId_pageColletionId: {
                  directoryId: pageId,
                  pageColletionId: input.directoryId
                }
              },
              data: {
                directoryId: pageId,
                pageColletionId: input.directoryId
              }
            });
          } else {
            await tx.directory.create({
              data: {
                directoryId: pageId,
                pageColletionId: input.directoryId
              }
            });
          }
        }

        return ctx.prisma.page.update({
          where: {
            id: pageId
          },
          data: updatedPage,
          include: { pageInfo: true, directory: true }
        });
      });
    }),

  getByPath: publicProcedure
    .input(
      z.object({
        id: z.string().optional(),
        path: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.page.findFirst({
        where: {
          OR: [{ id: input.id }, { path: input.path }]
        },
        include: {
          widgets: {
            where: {
              visible: true
            },
            include: {
              widget: true
            }
          }
        }
      });
    }),

  getAllDirectory: protectedProcedure.query(({ ctx }) => {
    if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
    return ctx.prisma.page.findMany({
      where: {
        type: 'DIRECTORY'
      },
      include: {
        pageInfo: {
          include: {
            language: true
          }
        }
      }
    });
  }),

  getById: protectedProcedure
    .input(
      z.object({
        id: z.string().optional(),
        path: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.page.findFirst({
        where: {
          OR: [{ id: input.id }, { path: input.path }],
          active: true
        },
        orderBy: {
          position: 'asc'
        },
        include: {
          pageInfo: {
            include: {
              language: true
            }
          },
          collectionPage: {
            include: {
              collectionPage: {
                include: {
                  PagesCollectionItems: {
                    where: {
                      active: true
                    },
                    orderBy: {
                      position: 'asc'
                    },
                    include: {
                      attachments: true,
                      translations: {
                        include: {
                          lang: true
                        }
                      }
                    }
                  },
                  pageInfo: {
                    include: {
                      language: true
                    }
                  }
                }
              }
            }
          }
        }
      });
    }),

  updateWidget: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.any().optional(),
        position: z.number().optional(),
        visible: z.boolean().optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const result = await ctx.prisma.pageToWidget.update({
        data: {
          ...(input.hasOwnProperty('content') ? { content: input.content } : {}),
          ...(input.hasOwnProperty('position') ? { position: input.position } : {}),
          ...(input.hasOwnProperty('visible') ? { visible: input.visible } : {}),
        },
        where: {
          id: input.id
        },
        include: {
          widget: true
        }
      });

      return result;
    }),
  deleteWidGet: protectedProcedure.input(z.object({ id: z.string() })).mutation(({ ctx, input }) => {
    if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
    return ctx.prisma.pageToWidget.delete({ where: { id: input.id } });
  }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        path: z.string().optional(),
        type: z.enum(['PAGE', 'REPOSITORY', 'COLLECTION', 'SIMPLE']).optional(),
        widgets: z
          .object({
            id: z.string(),
            PageToWidgetId: z.string(),
            content: z.any().optional()
          })
          .optional(),
        action: z.enum(['ADD', 'UPD']).optional()
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const widgetAddDel = input.widgets
        ? input.action === 'ADD'
          ? {
              widgets: {
                create: {
                  widgetId: input.widgets?.id,
                  content: {}
                }
              }
            }
          : {}
        : {};

      const widgetUpdate =
        input.widgets && input.widgets.PageToWidgetId
          ? [
              ctx.prisma.pageToWidget.update({
                where: {
                  id: input.widgets.PageToWidgetId
                },
                data: {
                  content: input.widgets.content
                }
              })
            ]
          : [];
      return ctx.prisma.$transaction([
        ctx.prisma.page.update({
          where: {
            id: input.id
          },
          data: {
            ...widgetAddDel,
            title: input.title,
            path: input.path,
            type: input.type ?? PageTypes.PAGE
          }
        }),
        ...widgetUpdate
      ]);
    }),
  getAllTags: protectedProcedure.query(({ ctx }) => {
    if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
    return ctx.prisma.tagsItems.findMany();
  }),

  getByPageTags: publicProcedure
    .input(
      z.object({
        PageId: z.string()
      })
    )
    .query(({ input, ctx }) => {
      return ctx.prisma.tagsItems.findMany({
        where: {
          item: {
            some: {
              AND: {
                pageId: input.PageId,
                active: true
              }
            }
          }
        }
      });
    }),

  getItemsCollections: publicProcedure
    .input(
      z
        .object({
          idPage: z.string(),
          take: z.number().optional(),
          skip: z.number().optional(),

          filters: z
            .object({
              AND: z.array(
                z.object({
                  translations: z
                    .object({
                      some: z
                        .object({
                          OR: z
                            .array(
                              z.object({
                                title: z
                                  .object({
                                    contains: z.string().optional(),
                                    mode: z.literal('insensitive')
                                  })
                                  .optional(),
                                body: z
                                  .object({
                                    contains: z.string().optional(),
                                    mode: z.literal('insensitive')
                                  })
                                  .optional()
                              })
                            )
                            .optional()
                        })
                        .optional()
                    })
                    .optional()
                })
              )
            })
            .optional()
        })
        .optional()
    )
    .query(({ input, ctx }) => {
      return ctx.prisma.$transaction([
        ctx.prisma.pagesCollectionItems.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true, pageId: input?.idPage }] },
          orderBy: { position: 'asc' },
          include: {
            attachments: true,
            translations: {
              include: {
                lang: true
              }
            }
          }
        }),
        ctx.prisma.pagesCollectionItems.count({
          where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true, pageId: input?.idPage }] }
        })
      ]);
    }),

  getItemsRepository: publicProcedure
    .input(
      z
        .object({
          idPage: z.string(),
          take: z.number().optional(),
          skip: z.number().optional(),

          filters: z
            .object({
              AND: z
                .array(
                  z.object({
                    tags: z
                      .object({
                        some: z
                          .object({
                            id: z.object({
                              in: z.array(z.string())
                            })
                          })
                          .optional()
                      })
                      .optional(),
                    categories: z
                      .object({
                        some: z
                          .object({
                            categoryId: z.object({
                              in: z.array(z.string())
                            })
                          })
                          .optional()
                      })
                      .optional(),
                    type: z.enum([PageRepositoryItemType.ATTACHMENT, PageRepositoryItemType.LINK]).optional(),
                    translations: z
                      .object({
                        some: z
                          .object({
                            OR: z
                              .array(
                                z.object({
                                  title: z
                                    .object({
                                      contains: z.string().optional(),
                                      mode: z.literal('insensitive')
                                    })
                                    .optional(),
                                  body: z
                                    .object({
                                      contains: z.string().optional(),
                                      mode: z.literal('insensitive')
                                    })
                                    .optional()
                                })
                              )
                              .optional()
                          })
                          .optional()
                      })
                      .optional()
                  })
                )
                .optional()
            })
            .optional(),
          sort: z
            .object({
              position: z.enum(['asc', 'desc']).optional(),
              createdAt: z.enum(['asc', 'desc']).optional()
            })
            .optional()
        })
        .optional()
    )
    .query(({ input, ctx }) => {
      return ctx.prisma.$transaction([
        ctx.prisma.pageRepositoryItem.findMany({
          take: input?.take ?? 100,
          skip: input?.skip ?? 0,
          orderBy: input?.sort ?? undefined,
          where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true, pageId: input?.idPage }] },

          include: {
            attachments: true,
            categories: {
              include: {
                category: true
              }
            },
            translations: {
              include: {
                lang: true
              }
            },
            tags: true
          }
        }),
        ctx.prisma.pageRepositoryItem.count({
          where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true, pageId: input?.idPage }] }
        })
      ]);
    }),

  getCategoryItem: protectedProcedure
    .input(
      z.object({
        idPage: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.pageRepositoryCategory.findMany({
        where: {
          pageId: input.idPage
        },
        include: {
          translations: {
            include: {
              lang: true
            }
          }
        }
      });
    }),

  addItemRepository: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        categoryId: z.string().optional(),
        position: z.number().optional(),
        tags: z.array(z.string()),
        image: z.string().optional(),
        type: z.enum([PageRepositoryItemType.ATTACHMENT, PageRepositoryItemType.LINK]),
        openNewPage: z.boolean().optional(),
        ShowInScialNetwoks: z.boolean().optional(),
        attachment: z
          .object({
            name: z.string(),
            size: z.string(),
            type: z.string(),
            path: z.string()
          })
          .optional(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional()
            })
          })
        )
      })
    )

    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const Item = {
        image: input.image,
        position: input.position,
        ...(input.categoryId
          ? {
              categories: {
                createMany: {
                  data: {
                    categoryId: input.categoryId
                  }
                }
              }
            }
          : {}),
        pageId: input.pageId,
        openNewPage: input.openNewPage,
        socialNetworks: input.ShowInScialNetwoks,
        type: input.type,
        ...(input.attachment
          ? {
              attachments: {
                createMany: {
                  data: [
                    {
                      name: input.attachment.name,
                      size: input.attachment.size,
                      type: input.attachment.type,
                      path: input.attachment.path
                    }
                  ]
                }
              }
            }
          : {}),
        tags: {
          connectOrCreate: input.tags.map((t) => {
            return {
              where: { name: t },
              create: { name: t }
            };
          })
        },
        translations: {
          createMany: {
            data: input.translations.map((lang) => {
              return {
                langId: lang.languageId,
                url: lang.info.link || '',
                body: lang.info.description || '',
                title: lang.info.name || ''
              };
            })
          }
        }
      };
      return ctx.prisma.pageRepositoryItem.create({ data: Item, include: { translations: true, attachments: true } });
    }),

  getCountersWitgets: protectedOrPublicProcedure.query(({ ctx }) => {
    return ctx.prisma.$transaction([
      ctx.prisma.idea.count({
        where: {
          state: 'PUBLISHED',
          active: true
        }
      }),
      ctx.prisma.contest.count({
        where: {
          active: true
        }
      }),
      ctx.prisma.user.count({
        where: {
          ideas: {
            some: {
              active: true,
              state: 'PUBLISHED'
            }
          }
        }
      })
    ]);
  }),

  getAllItem: protectedProcedure
    .input(
      z.object({
        id: z.string().optional(),
        path: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.pagesCollectionItems.findFirst({
        where: {
          OR: [{ id: input.id }]
        },
        include: {
          translations: {
            include: {
              lang: true
            }
          },
          attachments: true,
          page: {
            include: {
              pageInfo: true
            }
          }
        }
      });
    }),

  getAllItemRepository: protectedProcedure
    .input(
      z.object({
        id: z.string().optional(),
        path: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.pageRepositoryItem.findFirst({
        where: {
          OR: [{ id: input.id }]
        },
        include: {
          translations: {
            include: {
              lang: true
            }
          },
          attachments: true,
          page: {
            include: {
              pageInfo: true
            }
          }
        }
      });
    }),

  addItemCollection: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        position: z.number().optional(),
        image: z.string().optional(),
        type: z.enum([
          ItemPageCollectionTypes.ARCHIVE,
          ItemPageCollectionTypes.ARTICLE,
          ItemPageCollectionTypes.LINK,
          ItemPageCollectionTypes.MODAL,
          ItemPageCollectionTypes.VIDEO
        ]),
        openNewPage: z.boolean().optional(),
        attachment: z
          .object({
            name: z.string(),
            size: z.string(),
            type: z.string(),
            path: z.string()
          })
          .optional(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional()
            })
          })
        )
      })
    )

    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const page = {
        image: input.image,
        position: input.position,
        pageId: input.pageId,
        type: input.type,
        openNewPage: input.openNewPage,
        ...(input.attachment
          ? {
              attachments: {
                createMany: {
                  data: [
                    {
                      name: input.attachment.name,
                      size: input.attachment.size,
                      type: input.attachment.type,
                      path: input.attachment.path
                    }
                  ]
                }
              }
            }
          : {}),
        translations: {
          createMany: {
            data: input.translations.map((lang) => {
              return {
                langId: lang.languageId,
                url: lang.info.link || '',
                body: lang.info.description || '',
                title: lang.info.name || ''
              };
            })
          }
        }
      };
      return ctx.prisma.pagesCollectionItems.create({ data: page, include: { translations: true, attachments: true } });
    }),
  updateItemCollection: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        position: z.number().optional(),
        image: z.string().optional(),
        deleteImage: z.boolean().optional(),
        type: z.enum([
          ItemPageCollectionTypes.ARCHIVE,
          ItemPageCollectionTypes.ARTICLE,
          ItemPageCollectionTypes.LINK,
          ItemPageCollectionTypes.MODAL,
          ItemPageCollectionTypes.VIDEO
        ]),
        openNewPage: z.boolean().optional(),
        attachment: z
          .object({
            name: z.string(),
            size: z.string(),
            type: z.string(),
            path: z.string()
          })
          .optional(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const updatedItem = {
        ...(input.deleteImage ? { image: null } : {}),
        ...(input.image ? { image: input.image } : {}),
        position: input.position,
        type: input.type,
        openNewPage: input.openNewPage,
        translations: {
          createMany: {
            data: input.translations.map((lang) => {
              return {
                langId: lang.languageId,
                url: lang.info.link || '',
                body: lang.info.description || '',
                title: lang.info.name || ''
              };
            })
          }
        }
      };
      return ctx.prisma.$transaction(async (tx) => {
        await tx.pageItemCollectionToTranslation.deleteMany({ where: { itemId: input.id } });

        if (input.attachment && input.attachment.name) {
          const existingAttachment = await tx.pageCollectionItemAttachment.findFirst({
            where: {
              itemId: input.id
            }
          });

          if (existingAttachment) {
            await tx.pageCollectionItemAttachment.update({
              where: {
                id: existingAttachment.id
              },
              data: {
                name: input.attachment.name,
                size: input.attachment.size,
                type: input.attachment.type,
                path: input.attachment.path
              }
            });
          } else {
            await tx.pageCollectionItemAttachment.create({
              data: {
                itemId: input.id,
                name: input.attachment.name,
                size: input.attachment.size,
                type: input.attachment.type,
                path: input.attachment.path
              }
            });
          }
        }

        await tx.pagesCollectionItems.update({
          where: { id: input.id },
          data: updatedItem,
          include: { translations: true, attachments: true }
        });
      });
    }),

  updateItemRepository: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        position: z.number().optional(),
        categoryId: z.string().optional(),
        listToDeleteTags: z.array(z.string()),
        listToAddTags: z.array(z.string()),
        image: z.string().optional(),
        deleteImage: z.boolean().optional(),
        type: z.enum([PageRepositoryItemType.ATTACHMENT, PageRepositoryItemType.LINK]),
        openNewPage: z.boolean().optional(),
        ShowInScialNetwoks: z.boolean().optional(),
        attachment: z
          .object({
            name: z.string(),
            size: z.string(),
            type: z.string(),
            path: z.string()
          })
          .optional(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional(),
              description: z.string().optional(),
              link: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const updatedItem = {
        ...(input.deleteImage ? { image: null } : {}),
        ...(input.image ? { image: input.image } : {}),
        position: input.position,
        type: input.type,
        tags: {
          connectOrCreate: input.listToAddTags.map((t) => {
            return {
              where: { name: t },
              create: { name: t }
            };
          }),
          disconnect: input.listToDeleteTags?.map((t) => {
            return { name: t };
          })
        },
        openNewPage: input.openNewPage,
        socialNetworks: input.ShowInScialNetwoks,

        translations: {
          createMany: {
            data: input.translations.map((lang) => {
              return {
                langId: lang.languageId,
                url: lang.info.link || '',
                body: lang.info.description || '',
                title: lang.info.name || ''
              };
            })
          }
        }
      };
      return ctx.prisma.$transaction(async (tx) => {
        await tx.pageItemToTranslation.deleteMany({ where: { itemId: input.id } });

        if (input.categoryId) {
          await tx.pageRepositoryItemCategory.deleteMany({
            where: {
              itemId: input.id
            }
          });

          await tx.pageRepositoryItemCategory.create({
            data: {
              categoryId: input.categoryId ?? '',
              itemId: input.id ?? ''
            }
          });
        }

        if (input.attachment && input.attachment.name) {
          const existingAttactment = await tx.pageRepositoryItemAttachment.findFirst({
            where: {
              itemId: input.id
            }
          });

          if (existingAttactment) {
            await tx.pageRepositoryItemAttachment.update({
              where: {
                id: existingAttactment.id
              },
              data: {
                name: input.attachment.name,
                size: input.attachment.size,
                type: input.attachment.type,
                path: input.attachment.path
              }
            });
          } else {
            await tx.pageRepositoryItemAttachment.create({
              data: {
                itemId: input.id,
                name: input.attachment.name,
                size: input.attachment.size,
                type: input.attachment.type,
                path: input.attachment.path
              }
            });
          }
        }

        await tx.pageRepositoryItem.update({
          where: { id: input.id },
          data: updatedItem,
          include: { translations: true, attachments: true }
        });
      });
    }),

  removeItemCollection: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.pagesCollectionItems.update({
        where: {
          id: input.id
        },
        data: {
          active: false
        }
      });
    }),
  removeItemRepository: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.pageRepositoryItem.update({
        where: {
          id: input.id
        },
        data: {
          active: false
        }
      });
    }),
  removeRepositoryCategory: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.pageRepositoryCategory.update({
        where: {
          id: input.id
        },
        data: {
          active: false
        }
      });
    }),

  UpdateCategory: protectedProcedure
    .input(
      z.object({
        CategoryId: z.string(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      return ctx.prisma.$transaction(async (tx) => {
        await tx.repositoryCategoryToTranslation.deleteMany({ where: { categoryId: input.CategoryId } });

        for (const tr of input.translations) {
          await tx.repositoryCategoryToTranslation.create({
            data: {
              title: tr.info.name ?? '',
              langId: tr.languageId,
              categoryId: input.CategoryId
            }
          });
        }
      });
    }),

  createCategory: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        translations: z.array(
          z.object({
            languageId: z.string(),
            info: z.object({
              name: z.string().optional()
            })
          })
        )
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!isAuthorizedForCms({ role: ctx.session.user.role?.name })) throw new Error('You are not authorized to use this');
      const category = await ctx.prisma.pageRepositoryCategory.create({
        data: {
          pageId: input.pageId
        }
      });
      return ctx.prisma.$transaction(
        input.translations.map((tr) => {
          return ctx.prisma.repositoryCategoryToTranslation.create({
            data: {
              title: tr.info.name ?? '',
              langId: tr.languageId,
              categoryId: category.id
            }
          });
        })
      );
    })
});
