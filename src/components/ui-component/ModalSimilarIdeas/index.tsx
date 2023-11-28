/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import React, { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import withSnackbar from '@/hoc/withSnackbar';
import Radio from '@mui/material/Radio';
import CloseIcon from '@mui/icons-material/Close';
import { Divider, FormControlLabel, RadioGroup, Typography, Box, CircularProgress } from '@mui/material';
import InputText from '@/components/ui-component/InputText';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from '../Button';
import { useRouter } from 'next/router';
import type { Prisma } from '@prisma/client';
import type { FilterType } from '@/components/idea/ListIdeas';
import { api } from '@/utils/api';
import { type IdeaView } from '../Idea';
import { useTranslations } from 'next-intl';

type IdeaWhereInput = Prisma.IdeaWhereInput;

interface ModalComponentProps {
  open: boolean;
  idea: IdeaView;
  onClose: () => void;
}

const ModalComponent = ({ idea, open, onClose }: ModalComponentProps) => {
  const [filters, setFilters] = useState<IdeaWhereInput>({ AND: [] });
  const [ideaReportId, setIdeaReportId] = useState('');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const t = useTranslations(`ModalReportDuplicateIdea`);

  const { data, isLoading } = api.ideas.getAll.useQuery({ filters: filters as FilterType });

  const markAsDuplicate = api.ideas.markAsDuplicate.useMutation();

  const setDuplicate = () => {
    setLoading(true);
    markAsDuplicate
      .mutateAsync({
        id: ideaReportId,
        duplicate: true,
        mainIdeaId: idea.id,
        createById: idea.createdById
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.log(err);
      });
  };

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

  const [ideas, totalIdeas] = isLoading ? [[], 0] : data ?? [[], 0];

  const handleClose = () => {
    onClose();
  };

  return (
    <div>
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth disablePortal>
        <DialogTitle>
          <div className="flex items-center justify-between">
            <span>{t('title')}</span>
            <IconButton edge="end" color="inherit" onClick={handleClose} aria-label="close">
              <CloseIcon />
            </IconButton>
          </div>
        </DialogTitle>
        <DialogContent className="w-full">
          <h5 style={{ color: '#008489' }}>{t('subTitle')}</h5>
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
            <h4 style={{ color: '#008489' }}>{t('selectIdeas')} </h4>
            <RadioGroup aria-label="ideas" name="ideas">
              {totalIdeas - 1 > 0 &&
                ideas
                  .filter((i) => i.id !== idea.id)
                  .slice(0, 9)
                  .map((idea) => (
                    <div key={idea.id}>
                      <FormControlLabel
                        value={idea.id}
                        control={<Radio onChange={() => setIdeaReportId(idea.id)} checked={ideaReportId === idea.id} />}
                        label={
                          <Typography style={{ color: '#cc5734' }}>
                            <a href={`/ideas/${idea.id}/view`}>
                              {idea.ideaInfo[0]?.title ?? ''}
                              <OpenInNewIcon style={{ marginLeft: '4px', color: 'black', fontSize: 15, verticalAlign: 'middle' }} />
                            </a>
                          </Typography>
                        }
                      />
                    </div>
                  ))}
            </RadioGroup>
            {isLoading && (
              <Box sx={{ display: 'flex' }}>
                <CircularProgress />
              </Box>
            )}
          </div>
          <Divider />
          <div className="flex justify-end">
            <div className="absolute m-7 mr-20">{loading && <CircularProgress size={20} className="text-secondary" />}</div>

            <Button label={t('send')} disabled={!ideaReportId} onClick={setDuplicate} classButton="mt-5" primary={true} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default withSnackbar(ModalComponent);
