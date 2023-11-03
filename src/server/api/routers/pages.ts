/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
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
        image: z.string().optional(),
        type: z.enum([PageTypes.PAGE, PageTypes.REPOSITORY, PageTypes.DIRECTORY, PageTypes.COLLECTION, PageTypes.SIMPLE])
      })
    )
    .mutation(({ ctx, input }) => {
      const page = {
        title: input.title,
        path: input.path,
        image: input.image,
        type: input.type,
        menu: input.menu,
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
        menu: z.boolean().optional(),
        email: z.boolean().optional(),
        image: z.string().optional(),
        type: z.enum([PageTypes.PAGE, PageTypes.REPOSITORY, PageTypes.DIRECTORY, PageTypes.COLLECTION, PageTypes.SIMPLE])
      })
    )
    .mutation(async ({ ctx, input }) => {
      const pageId = input.pageId;

      const updatedPage = {
        title: input.title,
        path: input.path,
        image: input.image,
        type: input.type,
        menu: input.menu,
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

  getByPath: protectedProcedure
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
            include: {
              widget: true
            }
          }
        }
      });
    }),

  getAllDirectory: protectedProcedure.query(({ ctx }) => {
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

  getAll: protectedProcedure
    .input(
      z.object({
        id: z.string().optional(),
        path: z.string().optional()
      })
    )
    .query(({ ctx, input }) => {
      return ctx.prisma.page.findMany({
        where: {
          OR: [{ id: input.id }, { path: input.path }]
        },
        include: {
          widgets: {
            include: {
              widget: true
            }
          }
        }
      });
    }),
  updateWidget: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        widgetId: z.string(),
        content: z.any().optional(),
        position: z.number().optional()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.pageToWidget.update({
        data: {
          ...(input.hasOwnProperty('content') ? { content: input.content } : {}),
          ...(input.hasOwnProperty('position') ? { position: input.position } : {})
        },
        where: {
          pageId_widgetId: {
            pageId: input.id,
            widgetId: input.widgetId
          }
        }
      });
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
            content: z.any().optional()
          })
          .optional(),
        action: z.enum(['ADD', 'UPD', 'DEL']).optional()
      })
    )
    .mutation(({ ctx, input }) => {
      const widgetAddDel = input.widgets
        ? input.action === 'ADD'
          ? {
              widgets: {
                connectOrCreate: {
                  where: {
                    pageId_widgetId: {
                      pageId: input.id,
                      widgetId: input.widgets?.id
                    }
                  },
                  create: {
                    widgetId: input.widgets?.id,
                    content: {}
                  }
                }
              }
            }
          : input.action === 'DEL'
          ? {
              widgets: {
                disconnect: {
                  pageId_widgetId: {
                    pageId: input.id,
                    widgetId: input.widgets?.id
                  }
                }
              }
            }
          : {}
        : {};

      const widgetUpdate =
        input.widgets && input.widgets.id
          ? [
              ctx.prisma.pageToWidget.update({
                where: {
                  pageId_widgetId: {
                    pageId: input.id,
                    widgetId: input.widgets.id
                  }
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
    return ctx.prisma.tagsItems.findMany();
  }),

  getByPageTags: protectedProcedure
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

  getItemsRepository: protectedProcedure
    .input(
      z.object({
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
                                  contains: z.string().optional()
                                })
                                .optional(),
                                 body: z
                                .object({
                                  contains: z.string().optional()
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
      }).optional()
    )
    .query(({ input, ctx }) => {
      return ctx.prisma.pageRepositoryItem.findMany({
        take: input?.take ?? 100,
        skip: input?.skip ?? 0,
        orderBy: input?.sort ?? undefined,
        where: { AND: [...(input?.filters ? [input?.filters] : []), { active: true }] } ?? undefined,
     
        include:{
          attachments: true,
          categories: {
            include: {
              category: true
            }
          },
          translations: {
            include:{
              lang: true
            }
          },
          tags: true
        }
      });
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
  updateRepositoryItem: protectedProcedure
    .input(
      z.object({
        linkId: z.string(),
        pageId: z.string(),
        position: z.number().optional(),
        image: z.string().optional(),
        selectedCategories: z.array(
          z.object({
            id: z.string(),
            action: z.enum(['ADD', 'DEL'])
          })
        ),
        translations: z
          .array(
            z.object({
              title: z.string(),
              body: z.string(),
              url: z.string().optional(),
              lang: z.string()
            })
          )
          .optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const categoriesActions = input.selectedCategories.reduce(
        (acc, item) => {
          return {
            ...acc,
            createMany: { data: [...acc.createMany.data, { categoryId: item.id }] },
            deleteMany: [
              ...acc.deleteMany,
              ...(item.action === 'DEL'
                ? [{ categoryId: item.id, itemId: input.linkId }]
                : ([] as { categoryId: string; itemId: string }[]))
            ]
          };
        },
        { createMany: { data: [] as { categoryId: string }[] }, deleteMany: [] as { categoryId: string; itemId: string }[] }
      );

      const repositoryItem = await ctx.prisma.pageRepositoryItem.update({
        where: {
          id: input.linkId
        },
        data: {
          position: input?.position,
          image: input?.image,
          pageId: input?.pageId,
          type: 'LINK',
          ...(categoriesActions.createMany.data.length || categoriesActions.deleteMany.length
            ? {
                categories: {
                  ...(categoriesActions.createMany.data.length ? { createMany: categoriesActions.createMany } : {}),
                  ...(categoriesActions.deleteMany.length ? { deleteMany: categoriesActions.deleteMany } : {})
                }
              }
            : {})
        }
      });
      return ctx.prisma.$transaction([
        ...(input.translations
          ? input.translations.map((tr) =>
              ctx.prisma.pageItemToTranslation.update({
                where: {
                  itemId_langId: {
                    itemId: input.linkId,
                    langId: tr.lang
                  }
                },
                data: {
                  body: tr.body,
                  title: tr.title,
                  ...(tr.url ? { url: tr.url } : {}),
                  itemId: repositoryItem.id,
                  langId: tr.lang
                }
              })
            )
          : [])
      ]);
    }),
  addRepositoryFile: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        position: z.number().optional(),
        attachment: z.object({
          name: z.string(),
          size: z.string(),
          type: z.string(),
          path: z.string()
        }),
        selectedCategories: z.array(
          z.object({
            id: z.string(),
            label: z.string()
          })
        ),
        translations: z
          .array(
            z.object({
              title: z.string(),
              body: z.string(),
              url: z.string().optional(),
              lang: z.string()
            })
          )
          .optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const repositoryItem = await ctx.prisma.pageRepositoryItem.create({
        data: {
          position: input?.position,
          pageId: input?.pageId,
          type: 'ATTACHMENT',
          ...(input.selectedCategories.length
            ? {
                categories: {
                  createMany: {
                    data: input.selectedCategories.map((cat) => ({ categoryId: cat.id }))
                  }
                }
              }
            : {})
        }
      });
      return ctx.prisma.$transaction([
        ...(input.translations
          ? input.translations?.map((tr) =>
              ctx.prisma.pageItemToTranslation.create({
                data: {
                  body: tr.body,
                  title: tr.title,
                  ...(tr.url ? { url: tr.url } : {}),
                  itemId: repositoryItem.id,
                  langId: tr.lang
                }
              })
            )
          : []),
        ctx.prisma.pageRepositoryItemAttachment.create({
          data: {
            name: input.attachment.name,
            size: input.attachment.size,
            type: input.attachment.type,
            path: input.attachment.path,
            itemId: repositoryItem.id
          }
        })
      ]);
    }),
  updateRepositoryFile: protectedProcedure
    .input(
      z.object({
        pageId: z.string(),
        attachmentId: z.string(),
        position: z.number().optional(),
        attachment: z
          .object({
            name: z.string(),
            size: z.string(),
            type: z.string(),
            path: z.string()
          })
          .optional(),
        selectedCategories: z.array(
          z.object({
            id: z.string(),
            action: z.enum(['ADD', 'DEL'])
          })
        ),
        translations: z
          .array(
            z.object({
              title: z.string(),
              body: z.string(),
              url: z.string().optional(),
              lang: z.string()
            })
          )
          .optional()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const categoriesActions = input.selectedCategories.reduce(
        (acc, item) => {
          return {
            ...acc,
            createMany: { data: [...acc.createMany.data, { categoryId: item.id }] },
            deleteMany: [
              ...acc.deleteMany,
              ...(item.action === 'DEL'
                ? [{ categoryId: item.id, itemId: input.attachmentId }]
                : ([] as { categoryId: string; itemId: string }[]))
            ]
          };
        },
        { createMany: { data: [] as { categoryId: string }[] }, deleteMany: [] as { categoryId: string; itemId: string }[] }
      );

      const repositoryItem = await ctx.prisma.pageRepositoryItem.update({
        where: {
          id: input.attachmentId
        },
        data: {
          position: input?.position,
          pageId: input?.pageId,
          type: 'ATTACHMENT',
          ...(categoriesActions.createMany.data.length || categoriesActions.deleteMany.length
            ? {
                categories: {
                  ...(categoriesActions.createMany.data.length ? { createMany: categoriesActions.createMany } : {}),
                  ...(categoriesActions.deleteMany.length ? { deleteMany: categoriesActions.deleteMany } : {})
                }
              }
            : {}),
          ...(input.selectedCategories.length
            ? {
                categories: {
                  createMany: {
                    data: input.selectedCategories.map((cat) => ({ categoryId: cat.id }))
                  }
                }
              }
            : {})
        }
      });
      return ctx.prisma.$transaction([
        ...(input.translations
          ? input.translations?.map((tr) =>
              ctx.prisma.pageItemToTranslation.update({
                where: {
                  itemId_langId: {
                    itemId: input.attachmentId,
                    langId: tr.lang
                  }
                },
                data: {
                  body: tr.body,
                  title: tr.title,
                  ...(tr.url ? { url: tr.url } : {}),
                  itemId: repositoryItem.id,
                  langId: tr.lang
                }
              })
            )
          : []),
        ...(input.attachment
          ? [
              ctx.prisma.pageRepositoryItemAttachment.create({
                data: {
                  name: input.attachment.name,
                  size: input.attachment.size,
                  type: input.attachment.type,
                  path: input.attachment.path,
                  itemId: repositoryItem.id
                }
              })
            ]
          : [])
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
      const updatedItem = {
        image: input.image,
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
      const updatedItem = {
        image: input.image,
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

  removeRepositoryItem: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
      return ctx.prisma.pageRepositoryItem.delete({
        where: {
          id: input.id
        }
      });
    }),
  removeItemCollection: protectedProcedure
    .input(
      z.object({
        id: z.string()
      })
    )
    .mutation(({ ctx, input }) => {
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
