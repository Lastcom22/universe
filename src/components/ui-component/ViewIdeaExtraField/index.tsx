/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { type IdeaView } from '../Idea';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import parse from 'html-react-parser';

const ExtraFieldView = ({ idea }: { idea: IdeaView }) => {
  const langUser = useUserLanguage();

  return (
    <div className="mt-5 rounded border bg-white p-10 shadow-md">
      {idea.valueExtraField!.map(
        (extraFieldV) =>
          extraFieldV?.ideaExtraField &&
          (extraFieldV?.ideaExtraField?.type === 'DATE' ? (
            <div
              key={extraFieldV.id}
              className={`${extraFieldV?.ideaExtraField?.class ?? ''} mb-3 ${extraFieldV?.ideaExtraField?.hide ? 'hidden' : ''}`}
            >
              {extraFieldV?.ideaExtraField?.title && <span className="font-semibold">{extraFieldV?.ideaExtraField?.title}: </span>}
              <span>{extraFieldV.value ? DateTimeFormat(new Date(extraFieldV.value), langUser[1]) : ''}</span>
            </div>
          ) : extraFieldV?.ideaExtraField?.type === 'CHECK' ? (
            <div
              key={extraFieldV.id}
              className={`${extraFieldV?.ideaExtraField?.class ?? ''}  ${extraFieldV?.ideaExtraField?.hide ? 'hidden' : ''}  mb-5`}
            >
             {extraFieldV?.ideaExtraField?.title && <span className="font-semibold">{extraFieldV?.ideaExtraField?.title}: </span>}
              <span>
                {extraFieldV && extraFieldV.value && (
                  <>
                    {Object.entries(JSON.parse(extraFieldV.value))
                      .filter(([key, value]) => value === true)
                      .map(([key]) => (
                        <span key={key}> {key}, </span>
                      ))}
                  </>
                )}
              </span>
            </div>
          ) : extraFieldV?.ideaExtraField?.type === 'LONGTEXT' ? (
            <div
              key={extraFieldV.id}
              className={`${extraFieldV?.ideaExtraField?.class ?? ''}  ${extraFieldV?.ideaExtraField?.hide ? 'hidden' : ''} mb-5`}
            >
             {extraFieldV?.ideaExtraField?.title && <span className="font-semibold">{extraFieldV?.ideaExtraField?.title}: </span>}
             {parse(extraFieldV.value) && <span className='quill-content'>{parse(extraFieldV.value)}</span>} 
            </div>
          ) : (
            <div
              key={extraFieldV.id}
              className={`${extraFieldV?.ideaExtraField?.class ?? ''}  ${extraFieldV?.ideaExtraField?.hide ? 'hidden' : ''} mb-5`}
            >
              {extraFieldV?.ideaExtraField?.title && <span className="font-semibold">{extraFieldV?.ideaExtraField?.title}: </span>}
              {extraFieldV.value && <span>{extraFieldV.value}</span> }
            </div>
          ))
      )}
    </div>
  );
};

export default ExtraFieldView;
