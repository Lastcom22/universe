import React from 'react';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type SizeProp } from '@fortawesome/fontawesome-svg-core';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Image from 'next/image';
import { api } from '@/utils/api';

interface Props {
  currentCycle: string;
  detailView?: boolean;
  size?: SizeProp | undefined;
  avatarSize?: string;
  statusSize?: string;
  image?: string;
  width?: boolean;
  isCard?: boolean;
}

const IdeaLifeCycle = ({ currentCycle, image, detailView, size, isCard, avatarSize, width }: Props) => {
  const { data: groupCycles, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();

  if (lifeCycleGroupIsLoading || !groupCycles) return <>...</>;

  return (
    <div className="my-3 flex items-center justify-between">
      <div className={`${width ? 'sm:w-1/4' : 'w-2/4'} ${detailView ? 'mr-3' : ''}`}>
        <div className={`${detailView ? `${avatarSize ?? 'h-12 w-12 py-2 '}` : 'h-8 w-8'} m-1 rounded-full`}>
          <Image src={image || '/assets/images/StatusDefault.png'} width={500} height={500} alt="error" />
        </div>
      </div>

      <div className={`${width ? 'w-3/4' : 'w-full'} flex flex-col`}>
        <p className={`m-1 text-left text-xs ${isCard ? 'line-clamp-2' : ''}`} title={currentCycle}>{currentCycle}</p>
        <div className="flex flex-row flex-wrap items-center ">
          {groupCycles
            .filter((s) => s.order !== groupCycles.length - 1)
            .map((group, index) => {
              return (
                <div key={group?.id} className="align-center flex flex-row items-center">
                  {group.lifeCycle.filter((life) => life.name === currentCycle).length > 0 && (
                    <>
                      <div className={`rounded-full bg-cicleLife ${detailView ? 'h-4 w-4' : 'h-2 w-2'}`} title={`${group.name}`}></div>
                      <div className="m-1 self-center text-xs text-slate-400">
                        {index !== groupCycles.length - 2 ? <FontAwesomeIcon icon={faChevronRight as IconProp} size={size} /> : ''}
                      </div>
                    </>
                  )}
                  {group.lifeCycle.filter((life) => life.name === currentCycle).length === 0 && (
                    <>
                      <div className={` rounded-full bg-slate-400 ${detailView ? 'h-4 w-4' : 'h-2 w-2'}`} title={`${group.name}`}></div>
                      <div className="m-1 self-center text-xs text-slate-400">
                        {index !== groupCycles.length - 2 ? <FontAwesomeIcon icon={faChevronRight as IconProp} size={size} /> : ''}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default IdeaLifeCycle;
