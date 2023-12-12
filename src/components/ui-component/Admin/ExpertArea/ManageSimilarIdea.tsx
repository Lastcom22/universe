/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Dialog,
  DialogContent,
  RadioGroup,
  DialogTitle,
  IconButton,
  Divider,
  AccordionSummary,
  AccordionDetails,
  Button,
  Accordion,
  FormControlLabel,
  Radio,
  Typography,
  Box,
  CircularProgress
} from '@mui/material';
import type { FullIdea } from './RevisionModal';
import CloseIcon from '@mui/icons-material/Close';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import withSnackbar from '@/hoc/withSnackbar';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import parse from 'html-react-parser';
import InputText from '../../InputText';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { Prisma } from '@prisma/client';
import type { FilterType } from '@/components/idea/ListIdeas';
import { useState } from 'react';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

type IdeaWhereInput = Prisma.IdeaWhereInput;

const ManageSimilarIdeasModal = ({
  open,
  evaluatingIdea,
  setOpen,
  getLanguageId,
  sendNotifications
}: {
  open: boolean;
  evaluatingIdea: string | null;
  setOpen: (opn: boolean) => void;
  updateIdea: (idea: FullIdea) => void;
} & WithLanguageProps &
  WithNotificationProps) => {
  const [filters, setFilters] = useState<IdeaWhereInput>({ AND: [] });

  const t = useTranslations('AdminExpertArea.similarIdeas');
  const router = useRouter();
  const langId = getLanguageId();

  const [ideasRelations, setIdeasRelations] = useState<string[]>([]);
  const [ideasMains, setIdeasMains] = useState<string[]>([]);

  const {
    data: relatedRelationships,
    isLoading: ideasSimilarityIsLoading,
    refetch: refetchRelation
  } = api.SimilarityRelationship.getRelationWithIdea.useQuery({
    id: evaluatingIdea ?? ''
  });

  const DeleteDuplicate = api.ideas.deleteManegerDuplicate.useMutation();
  const SimilarityRelationship = api.SimilarityRelationship.create.useMutation();
  const DeleteRelation = api.SimilarityRelationship.delete.useMutation();

  const createDuplicationIdea = api.duplicateIdea.create.useMutation();
  const DeleteMainAndDuplicate = api.duplicateIdea.delete.useMutation();

  const [expanded, setExpanded] = useState<string | false>(false);

  const { data: ideasData, isLoading: isLoadingIdeas } = api.ideas.getAll.useQuery({ filters: filters as FilterType });

  const { data, isLoading, refetch } = api.ideas.getIdeaWithRevisions.useQuery({ id: evaluatingIdea ?? '' });

  const handelChangeFilter = (value: string) => {
    const newFilters: FilterType = { AND: [] };

    if (value.trim() !== '') {
      const searchCondition = {
        ideaInfo: {
          some: {
            OR: [
              { title: { contains: value, mode: 'insensitive' as const } },
              { description: { contains: value, mode: 'insensitive' as const } }
            ]
          }
        }
      };

      newFilters.AND.push(searchCondition);
    }
    setFilters(newFilters);
  };

  const relationshipsForIdea = relatedRelationships
    ?.filter((relationship) => relationship.ideaAId === evaluatingIdea || relationship.ideaBId === evaluatingIdea)
    .map((relationship) => {
      const otherIdea = relationship.ideaAId === evaluatingIdea ? relationship.ideaB : relationship.ideaA;
      const relatedRelationshipsId = relationship.id;
      return { otherIdea, relatedRelationshipsId };
    });

  const handleChangeAcord = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const [ideas, totalIdeas] = isLoadingIdeas ? [[], 0] : ideasData ?? [[], 0];

  const { data: ideaReport, isLoading: loadingReport } = api.ideas.get.useQuery({ id: data?.managedSimilar[0]?.mainIdeaId });

  const FiterIdeas = ideas.filter((f) => f.id !== data?.id);

  const deleteReport = () => {
    if (!data?.managedSimilar[0]?.id || !data?.id) {
      return;
    }
    DeleteDuplicate.mutateAsync({
      id: data?.managedSimilar[0]?.id,
      idIdea: data?.id
    })
      .then(() => {
        refetch();
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        console.log('');
      });
  };

  const HandelDeleteRelation = (id: string) => {
    DeleteRelation.mutateAsync({
      id: id
    })
      .then(() => {
        refetchRelation();
      })
      .catch((err) => console.log(err));
  };

  const HandelDeleteMainAndDuplicate = (id: string) => {
    DeleteMainAndDuplicate.mutateAsync({
      id: id
    })
      .then(() => {
        refetch();
      })
      .catch((err) => console.log(err));
  };

  const HandelClick = () => {
    if (!ideasRelations || !data) {
      return;
    }

    SimilarityRelationship.mutateAsync({
      ideaBId: ideasRelations,
      id: data.id
    })
      .then(() => {
        router.reload();
        sendNotifications();
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        console.log('finally');
      });

    if (ideasMains && data) {
      createDuplicationIdea
        .mutateAsync({
          mainIdea: ideasMains,
          id: data.id,
          createById: data.createdById
        })
        .then(() => {
          router.reload();
          sendNotifications();
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          console.log('finally');
        });
    }
  };

  const onChangeActionDuplicate = (id: string) => {
    if (ideasRelations.includes(id)) {
      const filteredIds = ideasRelations.filter((existingId) => existingId !== id);
      setIdeasRelations(filteredIds);
    }

    if (ideasMains.includes(id)) {
      const filteredIds = ideasMains.filter((existingId) => existingId !== id);
      setIdeasMains(filteredIds);
    } else {
      setIdeasMains([...ideasMains, id]);
    }
  };

  const onChangeActionRelation = (id: string) => {
    if (ideasMains.includes(id)) {
      const filteredIds = ideasMains.filter((existingId) => existingId !== id);
      setIdeasMains(filteredIds);
    }

    if (ideasRelations.includes(id)) {
      const filteredIds = ideasRelations.filter((existingId) => existingId !== id);
      setIdeasRelations(filteredIds);
    } else {
      setIdeasRelations([...ideasRelations, id]);
    }
  };

  if (isLoading || ideasSimilarityIsLoading || loadingReport) {
    return <>....</>;
  }

  return (
    <Dialog
      open={open}
      fullWidth
      disablePortal
      maxWidth={'xl'}
      onClose={() => {
        setOpen(false);
      }}
    >
      <DialogTitle sx={{ m: 0, p: 2 }}>
        {data?.ideaInfo.find((info) => info.languageId === langId)?.title ?? data?.ideaInfo[0]?.title ?? ''}
        <IconButton
          aria-label="close"
          onClick={() => {
            setOpen(false);
          }}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent>
        {data?.image && (
          <div className="mr-4 w-1/2">
            <Image src={data?.image ?? ''} width={500} height={700} alt="error" />
          </div>
        )}
        <div className="mb-5 rounded p-4 shadow-md">
          <b>{t('content')} </b>
          <div className="line-clamp-3 max-h-20 overflow-hidden">
            {' '}
            {parse(data?.ideaInfo.find((info) => info.languageId === langId)?.description ?? data?.ideaInfo[0]?.description ?? '')}
          </div>
        </div>
        <Divider />
        <div className="mt-3 flex justify-end">
          <Link href={`/ideas/${data?.id ?? ''}/view`} target="_blank">
            <Button variant="outlined">{t('viewIdea')}</Button>
          </Link>
        </div>
        <div className="my-5 border border-gray-300 p-9">
          {(relationshipsForIdea && relationshipsForIdea?.length > 0) ||
          (data?.mainIdea && data.mainIdea.length > 0) ||
          (data?.duplicateIdea && data.duplicateIdea.length > 0) ? (
            <div>
              {relationshipsForIdea && relationshipsForIdea?.length > 0 && (
                <div>
                  <h3>{t('ideasRelated')}</h3>
                  {relationshipsForIdea?.map((rel) => {
                    const ideaInfo = rel.otherIdea.ideaInfo.find((i) => i.languageId === langId) ?? rel.otherIdea.ideaInfo[0];
                    return (
                      <div className="my-5" key={rel.otherIdea.id}>
                        <a href={`/ideas/${rel.otherIdea.id}/view`} target="_blank" className="text-blue-500 hover:text-secondary">
                          {ideaInfo?.title}
                        </a>
                        <div className="mt-3">
                          <Button
                            variant="contained"
                            className="bg-white text-black"
                            onClick={() => HandelDeleteRelation(rel.relatedRelationshipsId)}
                          >
                            <CloseIcon /> {t('btncancel')}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {data?.mainIdea && data.mainIdea.length > 0 && (
                <div className="my-5">
                  <h3>{t('ideaMain')} </h3>

                  {data?.mainIdea?.map((main) => {
                    const ideaInfoMain = main.duplicateIdea.ideaInfo.find((i) => i.languageId === langId) ?? main.duplicateIdea.ideaInfo[0];
                    return (
                      <div className="my-5" key={main.id}>
                        <a href={`/ideas/${main.duplicateIdea.id}/view`} target="_blank" className="text-blue-500 hover:text-secondary">
                          {ideaInfoMain?.title}
                        </a>
                        <div className="mt-3">
                          <Button variant="contained" className="bg-white text-black" onClick={() => HandelDeleteMainAndDuplicate(main.id)}>
                            <CloseIcon /> {t('btncancel')}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {data?.duplicateIdea && data.duplicateIdea.length > 0 && (
                <div className="my-5">
                  <h3>{t('ideaDuplicate')} </h3>

                  {data?.duplicateIdea?.map((duplicate) => {
                    const ideaInfoDuplicate =
                      duplicate.mainIdea.ideaInfo.find((i) => i.languageId === langId) ?? duplicate.mainIdea.ideaInfo[0];
                    return (
                      <div className="my-5" key={duplicate.id}>
                        <a href={`/ideas/${duplicate.mainIdea.id}/view`} target="_blank" className="text-blue-500 hover:text-secondary">
                          {ideaInfoDuplicate?.title}
                        </a>
                        <div className="mt-3">
                          <Button
                            variant="contained"
                            className="bg-white text-black"
                            onClick={() => HandelDeleteMainAndDuplicate(duplicate.id)}
                          >
                            <CloseIcon /> {t('btncancel')}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="mb-4">
                <h4 className="font-bold">{t('ManageIdeas')}</h4>
              </div>
              <Divider />
              <div className="my-3">
                <div className="my-3">
                  {ideaReport && (
                    <div className="my-8">
                      <Accordion expanded={expanded === ideaReport.id} onChange={handleChangeAcord(ideaReport.id)}>
                        <AccordionSummary aria-controls="panel1bh-content" id="panel1bh-header">
                          <FormControlLabel
                            value={ideaReport.id}
                            control={<Radio />}
                            label={
                              <>
                                <Typography>
                                  {ideasRelations.includes(ideaReport.id) && <FileCopyIcon fontSize="small" />}
                                  {ideasMains.includes(ideaReport.id) && <ContentCopyIcon fontSize="small" />}
                                  {ideaReport.ideaInfo.find((i) => i.languageId === langId)?.title ?? ideaReport.ideaInfo[0]?.title ?? ''}
                                  <a href={`/ideas/${ideaReport.id}/view`}>
                                    <OpenInNewIcon style={{ marginLeft: '4px', color: 'black', fontSize: 15, verticalAlign: 'middle' }} />
                                  </a>
                                </Typography>
                                <Typography fontSize={11}>
                                  {t('reportBy')}
                                  <a
                                    href={`/users/${data?.managedSimilar[0]?.User.id ?? ''}/view`}
                                    className="text-blue-600 hover:text-secondary"
                                  >
                                    {data?.managedSimilar[0]?.User.name ?? ''}
                                  </a>
                                </Typography>
                              </>
                            }
                          />
                          <div className="flex flex-grow items-center justify-end">
                            <div>
                              <Typography className="font-normal text-gray-600">{`${t('createArt')} ${new Date(
                                ideaReport.createdAt
                              ).toLocaleDateString()}`}</Typography>
                            </div>
                          </div>
                        </AccordionSummary>
                        <AccordionDetails className="flex justify-end">
                          <div className="flex flex-col sm:flex-row sm:space-x-4">
                            <Button variant="contained" className="bg-white text-xs text-black sm:text-base" onClick={deleteReport}>
                              {t('btncancel')}
                            </Button>
                            <Button
                              variant="contained"
                              onClick={() => onChangeActionRelation(ideaReport.id)}
                              className={
                                ideasRelations.includes(ideaReport.id)
                                  ? 'bg-yellow-800 text-xs text-white sm:text-base'
                                  : 'bg-yellow-500 text-xs text-white sm:text-base'
                              }
                            >
                              {ideasRelations.includes(ideaReport.id) ? t('UnmarkRelated') : t('markRelated')}
                            </Button>
                            <Button
                              variant="contained"
                              onClick={() => onChangeActionDuplicate(ideaReport.id)}
                              className={
                                ideasMains.includes(ideaReport.id)
                                  ? 'bg-red-900 text-xs text-white sm:text-base'
                                  : 'bg-red-500 text-xs text-white sm:text-base'
                              }
                            >
                              {ideasMains.includes(ideaReport.id) ? t('UnmarkPrincipal') : t('markPrincipal')}
                            </Button>
                          </div>
                        </AccordionDetails>
                      </Accordion>
                    </div>
                  )}
                  <Divider />
                </div>

                <p className="font-bold">{t('IsSimilarIdea')}</p>
                <div className="flex w-full gap-0">
                  <InputText
                    className="my-0 p-3"
                    containerClassName="my-0 flex-1"
                    type="search"
                    placeholder="Search Idea"
                    id="search-idea-input"
                    onChange={(value) => handelChangeFilter(value)}
                  />
                  <IconButton className="mr-8">
                    <FontAwesomeIcon icon={faMagnifyingGlass as IconProp} size="xs" />
                  </IconButton>
                </div>
                <Divider />
                <div>
                  <RadioGroup aria-label={t('idea')} name={t('idea')}>
                    {totalIdeas > 0 &&
                      FiterIdeas.slice(0, 2).map((idea) => (
                        <div key={idea.id}>
                          <Accordion expanded={expanded === idea.id} onChange={handleChangeAcord(idea.id)}>
                            <AccordionSummary aria-controls="panel1bh-content" id="panel1bh-header">
                              <FormControlLabel
                                value={idea.id}
                                control={<Radio />}
                                label={
                                  <Typography>
                                    {ideasRelations.includes(idea.id) && <FileCopyIcon fontSize="small" />}
                                    {ideasMains.includes(idea.id) && <ContentCopyIcon fontSize="small" />}

                                    {idea.ideaInfo[0]?.title ?? ''}
                                    <a href={`/ideas/${idea.id}/view`}>
                                      <OpenInNewIcon style={{ marginLeft: '4px', color: 'black', fontSize: 15, verticalAlign: 'middle' }} />
                                    </a>
                                  </Typography>
                                }
                              />
                              <div className="flex flex-grow items-center justify-end">
                                <div>
                                  <Typography className="font-normal text-gray-600">{`${t('createArt')} ${new Date(
                                    idea.createdAt
                                  ).toLocaleDateString()}`}</Typography>
                                </div>
                              </div>
                            </AccordionSummary>
                            <AccordionDetails className="flex justify-end">
                              <div className="flex flex-col sm:flex-row sm:space-x-4">
                                <Button
                                  variant="contained"
                                  onClick={() => onChangeActionRelation(idea.id)}
                                  className={
                                    ideasRelations.includes(idea.id)
                                      ? 'bg-yellow-800 text-xs text-white sm:text-base'
                                      : 'bg-yellow-500 text-xs text-white sm:text-base'
                                  }
                                >
                                  {ideasRelations.includes(idea.id) ? t('UnmarkRelated') : t('markRelated')}
                                </Button>
                                <Button
                                  variant="contained"
                                  onClick={() => onChangeActionDuplicate(idea.id)}
                                  className={
                                    ideasMains.includes(idea.id)
                                      ? 'bg-red-900 text-xs text-white sm:text-base'
                                      : 'bg-red-500 text-xs text-white sm:text-base'
                                  }
                                >
                                  {ideasMains.includes(idea.id) ? t('UnmarkPrincipal') : t('markPrincipal')}
                                </Button>
                              </div>
                            </AccordionDetails>
                          </Accordion>
                        </div>
                      ))}
                  </RadioGroup>
                </div>
                <Divider />
                <div className="mt-4 rounded-lg bg-blue-100 p-4 text-xs sm:text-sm">
                  <div className="mb-2 flex items-center">
                    <div className="mr-2">
                      <CloseIcon />
                    </div>
                    <div>
                      <b>{t('DiscardSuggestion')}</b> {t('descDiscard')}
                    </div>
                  </div>
                  <div className="mb-2 flex items-center">
                    <div className="mr-2">
                      <FileCopyIcon />
                    </div>
                    <div>
                      <b>{t('MarkAsRelated')}</b>
                      {t('descRelated')}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="mr-2">
                      <ContentCopyIcon />
                    </div>
                    <div>
                      <b>{t('MarkAsPrimary')}</b>
                      {t('descPrimary')}
                    </div>
                  </div>
                </div>

                <div className="my-4 flex justify-between">
                  <h1></h1>
                  <Button variant="contained" onClick={HandelClick} className="bg-blue-500 text-white">
                    {t('btnConfrim')}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
        {isLoading ||
          (isLoadingIdeas && (
            <Box sx={{ display: 'flex' }}>
              <CircularProgress />
            </Box>
          ))}
      </DialogContent>
    </Dialog>
  );
};

export default withSnackbar(withLanguage(withNotification(ManageSimilarIdeasModal)));
