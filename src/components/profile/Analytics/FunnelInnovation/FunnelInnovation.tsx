import React from 'react';
import { CircularProgress, Divider } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CircleWithNumber from '@/components/ui-component/CardAnalyticsGeneral/CircleInfo';
import ArrowWithText from '@/components/ui-component/CardAnalyticsGeneral/ArrowInfo';
import { Tooltip } from '@mui/material';
import TrapezoidDiv from '@/components/ui-component/CardAnalyticsGeneral/Funnel';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';
import { styled } from '@mui/material/styles';
import { useTranslations } from 'next-intl';
import ArrowCircleDownRoundedIcon from '@mui/icons-material/ArrowCircleDownRounded';
import TableExperts from './ExpertFunnel/TableExpert';
import { api } from '@/utils/api';
import { type PropsAnalytic } from '../GeneralView/GeneralView';
import FormatIdeasDate from '@/utils/diffDateLifeCycleGroup/diffeDateIdeas';

const FunnelInnovation = ({ rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.FunnelInnovation');

  console.log(rawDateStar, rawDateEnd)

  const { data: historyStatus, isLoading: isLoadingHistoryStatus } = api.lifeCycleHistoric.getAllAnalyticsRange.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: StatusWithIdeas, isLoading: isLoadingStatus } = api.lifeCycle.getAllRangeAnalytics.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });

  const { data: ideasAll, isLoading: isLoadingIdeasAll } = api.ideas.getAll.useQuery({
    filters: { AND: [{ createdAt: { gte: rawDateStar, lte: rawDateEnd } }] }
  });

  if (isLoadingHistoryStatus || isLoadingIdeasAll || !historyStatus || isLoadingStatus) {
    return (
      <div className="flex justify-center">
        <CircularProgress />
      </div>
    );
  }

  const [ideas, totalIdeas] = isLoadingIdeasAll ? [[], 0] : ideasAll ?? [[], 0];

  const BorderLinearProgress = styled(LinearProgress)(() => ({
    height: 20,
    borderRadius: 5,
    [`&.${linearProgressClasses.colorPrimary}`]: {
      backgroundColor: '#ececec'
    },
    [`& .${linearProgressClasses.bar}`]: {
      borderRadius: 5,
      backgroundColor: '#002e30'
    }
  }));

  const IdeasstatusResivid = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 0);
  const IdeasstatusRefined = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 1);
  const IdeasstatusFinal = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 2);
  const IdeasstatusExit = ideas?.filter((idea) => idea.status.LifeCycleGroup.order === 3);

  // EnteredToRefined
  const fromEnteredToRefined = historyStatus.filter(
    (hist) => hist.oldStatus?.LifeCycleGroup.order === 0 && hist.status.LifeCycleGroup.order === 1
  );
  const diffAverageEnteredToRefined = fromEnteredToRefined.reduce((acc, elem) => acc + (elem.diffTime || 0), 0);
  const EnteredToImplantedAverage = fromEnteredToRefined.length > 0 ? diffAverageEnteredToRefined / fromEnteredToRefined.length : 0;
  //RefinedToImplanted

  const fromRefinedToImplanted = historyStatus.filter(
    (hist) => hist.oldStatus?.LifeCycleGroup.order === 1 && hist.status.LifeCycleGroup.order === 2
  );
  const diffAverageRefinedToImplanted = fromRefinedToImplanted.reduce((acc, elem) => acc + (elem.diffTime || 0), 0);
  const RefinedToImplantedAverage = fromRefinedToImplanted.length > 0 ? diffAverageRefinedToImplanted / fromRefinedToImplanted.length : 0;

  //DiffExtra

  const initialToOutputRange = FormatIdeasDate(ideas, 0, 3);

  const refinedToOutputRange = FormatIdeasDate(ideas, 1, 3);

  const initialToImplantadRange = FormatIdeasDate(ideas, 0, 2);

  return (
    <div>
      <h3>{t('ActivitySummary')}</h3>
      <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-6">
        <div className="text-center">
          <div className="flex justify-center">
            <CircleWithNumber backgroundColor="#002e30" number={IdeasstatusResivid?.length ?? 0} text={t('textCircule')} />
          </div>
          <h4 className="my-3 text-gray-500">{t('infoCircule')}</h4>
        </div>

        <div className="mt-6">
          <div className="mb-16 flex justify-center">
            <ArrowWithText backgroundColor="#777777" text={`${EnteredToImplantedAverage} ${t('ArrowWithText1')}`} />
          </div>
        </div>

        <div className="text-center">
          <div className="flex justify-center">
            <CircleWithNumber backgroundColor="#00777c" number={IdeasstatusRefined?.length ?? 0} text={t('textCircule')} />
          </div>
          <h4 className="my-3 text-gray-500">{t('infoCircule2')}</h4>
        </div>

        <div className="mt-6">
          <div className="mb-16 flex justify-center">
            <ArrowWithText backgroundColor="#777777" text={`${RefinedToImplantedAverage} ${t('ArrowWithText1')}`} />
          </div>
        </div>

        <div className="text-center">
          <div className="flex justify-center">
            <CircleWithNumber backgroundColor="#00777c" number={IdeasstatusFinal?.length ?? 0} text={t('textCircule')} />
          </div>
          <h4 className="my-3 text-gray-500">{t('infoCircule3')}</h4>
        </div>

        <Tooltip title={t('tooltipInfo')} placement="top-end" arrow>
          <div style={{ background: '#deded6' }} className="relative flex items-center space-x-2 rounded-lg p-2 text-black">
            <AccessTimeIcon sx={{ fontSize: '15px' }} />
            <span className="text-sm">
              {`${t('averageTimeInplanted')}${isNaN(initialToImplantadRange) ? 0 : initialToImplantadRange} ${t('day')}`}
            </span>
          </div>
        </Tooltip>
      </div>
      <Divider />

      <div className="my-9">
        <h3>{t('sectionFunnel')}</h3>
        <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-2">
          <div className="space-y-10">
            <TrapezoidDiv day={initialToOutputRange} width="400px" colorCircule="#002e30" number={IdeasstatusResivid?.length ?? 0}>
              <div>
                {t('init')}
                {StatusWithIdeas?.filter((st) => st.LifeCycleGroup.order === 0).map((status) => (
                  <div className="mt-0 lg:mt-6" key={status.id}>
                    <BorderLinearProgress variant="determinate" value={(status.ideas.length / totalIdeas) * 100} />
                    {`${status.name}: ${status.ideas.length} / ${totalIdeas}`}
                  </div>
                ))}
              </div>
            </TrapezoidDiv>
            <div>
              <Tooltip className="flex justify-center" title={t('arrowTootip')} placement="top-end" arrow>
                <div className="text-gray-400 ">
                  <ArrowCircleDownRoundedIcon />
                  <h5>
                    {EnteredToImplantedAverage} {t('day')}
                  </h5>
                </div>
              </Tooltip>
            </div>
            <TrapezoidDiv day={refinedToOutputRange} width="360px" number={IdeasstatusRefined?.length ?? 0} colorCircule="#00777c">
              <div>
                {t('stage2')}
                {StatusWithIdeas?.filter((st) => st.LifeCycleGroup.order === 1).map((status) => (
                  <div className="mt-0 lg:mt-6" key={status.id}>
                    <BorderLinearProgress variant="determinate" value={(status.ideas.length / totalIdeas) * 100} />
                    {`${status.name}: ${status.ideas.length} / ${totalIdeas}`}
                  </div>
                ))}
              </div>
            </TrapezoidDiv>
            <div>
              <Tooltip className="flex justify-center" title={t('TooltipInfoStage2')} placement="top-end" arrow>
                <div className="text-gray-400 ">
                  <ArrowCircleDownRoundedIcon />
                  <h5>
                    {RefinedToImplantedAverage} {t('day')}
                  </h5>
                </div>
              </Tooltip>
            </div>
            <TrapezoidDiv width="310px" number={IdeasstatusFinal?.length ?? 0} colorCircule="#00777c">
              <div>
                {t('FinalStage')}
                {StatusWithIdeas?.filter((st) => st.LifeCycleGroup.order === 2).map((status) => (
                  <div className="mt-0 lg:mt-6" key={status.id}>
                    <BorderLinearProgress variant="determinate" value={(status.ideas.length / totalIdeas) * 100} />
                    {`${status.name}: ${status.ideas.length} / ${totalIdeas}`}
                  </div>
                ))}
              </div>
            </TrapezoidDiv>
          </div>

          <div className="right-14 mt-16 flex space-x-4 sm:relative lg:absolute">
            <div>
              <CircleWithNumber backgroundColor="#002e30" number={IdeasstatusExit?.length ?? 0} text="Ideas" />
            </div>
            <div style={{ background: '#deded6', borderRadius: '8px' }} className={`w-[400px] p-4`}>
              <span>{t('ExitStage')}</span>
              {StatusWithIdeas?.filter((st) => st.LifeCycleGroup.order === 3).map((status) => (
                <div className="mt-0 lg:mt-6" key={status.id}>
                  <BorderLinearProgress variant="determinate" value={(status.ideas.length / totalIdeas) * 100} />
                  {`${status.name}: ${status.ideas.length} / ${totalIdeas}`}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Divider />
      <div className="my-9">
        <h3>{t('Expert')}</h3>
        <p>{t('desExpert')}</p>
        <TableExperts rawDateStar={rawDateStar} rawDateEnd={rawDateEnd} />
      </div>
    </div>
  );
};

export default FunnelInnovation;
