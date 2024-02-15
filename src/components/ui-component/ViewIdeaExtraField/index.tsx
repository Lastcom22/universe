/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { api } from '@/utils/api';
import { type IdeaView } from '../Idea';

const ExtraFieldView = ({ idea }: { idea: IdeaView }) => {
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  return (
    <div className="mt-5 rounded border bg-white p-10 shadow-md">
      {idea.valueExtraField.map(
        (extraFieldV) =>
          extraFieldV?.ideaExtraField &&
          (extraFieldV?.ideaExtraField?.type === 'DATE' ? (
            <div key={extraFieldV.id} className={`${extraFieldV?.ideaExtraField?.class ?? ''} mb-5`}>
              <span className="font-semibold">{extraFieldV?.ideaExtraField?.title}</span>
              <span>: {formatter.format(new Date(extraFieldV.value))}</span>
            </div>
          ) : extraFieldV?.ideaExtraField?.type === 'CHECK' ? (
            <div key={extraFieldV.id} className={`${extraFieldV?.ideaExtraField?.class ?? ''} mb-5`}>
              <span className="font-semibold">{extraFieldV?.ideaExtraField?.title}</span>
              <span>
                :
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
          ) : (
            <div key={extraFieldV.id} className={`${extraFieldV?.ideaExtraField?.class ?? ''} mb-5`}>
              <span className="font-semibold">{extraFieldV?.ideaExtraField?.title}</span>
              <span>: {extraFieldV.value}</span>
            </div>
          ))
      )}
    </div>
  );
};

export default ExtraFieldView;
