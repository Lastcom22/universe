/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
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
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import InputText from '../../InputText';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { Prisma } from '@prisma/client';
import type { FilterType } from '@/components/idea/ListIdeas';
import { useState } from 'react';

type IdeaWhereInput = Prisma.IdeaWhereInput;

const ManageSimilarIdeasModal = ({
  open,
  evaluatingIdea,
  setOpen
}: {
  open: boolean;
  evaluatingIdea: string | null;
  setOpen: (opn: boolean) => void;
  updateIdea: (idea: FullIdea) => void;
}) => {
  const [filters, setFilters] = useState<IdeaWhereInput>({ AND: [] });

  const [expanded, setExpanded] = useState<string | false>(false);

  const { data: ideasData, isLoading: isLoadingIdeas } = api.ideas.getAll.useQuery({ filters: filters as FilterType });

  const { data, isLoading, refetch } = api.ideas.getIdeaWithRevisions.useQuery({ id: evaluatingIdea ?? '' });

  const handelChangeFilter = (value: string) => {
    const newFilters: FilterType = { AND: [] };

    if (value.trim() !== '') {
      const searchCondition = {
        ideaInfo: {
          some: {
            OR: [{ title: { contains: value } }, { description: { contains: value } }]
          }
        }
      };

      newFilters.AND.push(searchCondition);
    }

    setFilters(newFilters);
  };

  const handleChangeAcord = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const [ideas, totalIdeas] = isLoadingIdeas ? [[], 0] : ideasData ?? [[], 0];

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
        {data?.ideaInfo.map((info) => info.title) ?? ''}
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
        <div className="mt-3">
          <b>Contenido: </b>
          <div className="my-5"> {data?.ideaInfo.map((info) => info.description) ?? ''}</div>
        </div>
        <Divider />
        <div className="mt-3 flex justify-end">
          <Link href={`/ideas/${data?.id ?? ''}/view`} target="_blank">
            <Button variant="outlined">{'ver idea'}</Button>
          </Link>
        </div>
        <div className="my-5 border border-gray-300  p-9">
          <div className="mb-4">
            <h4 className="font-bold">Gestionar ideas similares</h4>
          </div>
          <Divider />
          <div className="my-3">
            <p className="font-bold">¿Crees que esta idea es similar de otra ya existente?</p>
            <div className="flex w-full gap-0">
              <InputText
                className="my-0 p-3"
                containerClassName="my-0 flex-1"
                type="search"
                placeholder="Search Idea"
                id="search-idea-input"
                onChange={(value) => handelChangeFilter(value)}
              />
              <IconButton className="mr-8" onClick={() => console.log('lolo')}>
                <FontAwesomeIcon icon={faMagnifyingGlass as IconProp} size="xs" />{' '}
              </IconButton>
            </div>
            <Divider />
            <div>
              <RadioGroup aria-label="ideas" name="ideas">
                {totalIdeas > 0 &&
                  ideas.slice(0, 2).map((idea) => (
                    <div key={idea.id}>
                      <Accordion expanded={expanded === idea.id} onChange={handleChangeAcord(idea.id)}>
                        <AccordionSummary aria-controls="panel1bh-content" id="panel1bh-header">
                          <FormControlLabel
                            value={idea.id}
                            control={<Radio />}
                            label={
                              <Typography>
                                {idea.ideaInfo[0]?.title ?? ''}
                                <a href={`/ideas/${idea.id}/view`}>
                                  {idea.ideaInfo[0]?.title ?? ''}
                                  <OpenInNewIcon style={{ marginLeft: '4px', color: 'black', fontSize: 15, verticalAlign: 'middle' }} />
                                </a>
                              </Typography>
                            }
                          />
                          <div className="flex flex-grow items-center justify-end">
                            <div>
                              <Typography className="font-normal text-gray-600">{`Creada el ${new Date(
                                idea.createdAt
                              ).toLocaleDateString()}`}</Typography>
                            </div>
                          </div>
                        </AccordionSummary>
                        <AccordionDetails className="flex justify-end">
                          <div className="flex space-x-4">
                            <Button variant="contained" className="bg-yellow-500 text-white">
                              {'Marcar Como relacionada'}
                            </Button>
                            <Button variant="contained" className="bg-red-500 text-white">
                              {'Marcar como principal'}
                            </Button>
                          </div>
                        </AccordionDetails>
                      </Accordion>
                    </div>
                  ))}
              </RadioGroup>
            </div>
            <Divider />
            <div className="mt-4 rounded-lg bg-blue-100 p-4">
              <div className="mb-2 flex items-center">
                <div className="mr-2">
                  <CloseIcon />
                </div>
                <div>
                  <b>Descartar sugerencia</b> elimina la idea del listado de ideas similares por considerarse que tiene valor propio y no
                  está relacionada.
                </div>
              </div>
              <div className="mb-2 flex items-center">
                <div className="mr-2">
                  <FileCopyIcon />
                </div>
                <div>
                  <b>Marcar como relacionada</b> indica que la idea sugerida tiene similitud temática con la idea evaluada. Ambas pasarán a
                  mostrarse como ideas relacionadas en la vista de las ideas.
                </div>
              </div>
              <div className="flex items-center">
                <div className="mr-2">
                  <ContentCopyIcon />
                </div>
                <div>
                  <b>Marcar como principal</b> indica que la idea que se está evaluando es un duplicado de la idea sugerida y pasará a
                  marcarse como tal. La idea sugerida se mostrará como idea principal.
                </div>
              </div>
            </div>

            <div className="my-4 flex justify-between">
              <h1></h1>
              <Button variant="contained" className="bg-blue-500 text-white">
                {'Comfirmar y cerrar la ventana'}
              </Button>
            </div>
          </div>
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

export default withSnackbar(ManageSimilarIdeasModal);
