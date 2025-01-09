/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import { type UserView } from '@/pages/users/[id]/view';

const ExtraFieldViewUser = ({ user }: { user: UserView }) => {
  const langUser = useUserLanguage();

  return (
    <div className="mt-5 rounded border bg-white px-10 py-5 shadow-md">
      {user.valueExtraFields.map(
        (extraField) =>
          extraField?.userExtraField &&
          (extraField?.userExtraField?.type === 'DATE' ? (
            <div
              key={extraField.id}
              className={`${extraField?.userExtraField?.class ?? ''}  ${extraField?.userExtraField?.hide ? 'hidden' : ''} mb-5`}
            >
              <span className="font-semibold">{extraField?.userExtraField?.title}</span>
              <span>: {extraField.value ? DateTimeFormat(new Date(extraField.value), langUser[1]) : ''}</span>
            </div>
          ) : extraField?.userExtraField?.type === 'CHECK' ? (
            <div
              key={extraField.id}
              className={`${extraField?.userExtraField?.class ?? ''} ${extraField?.userExtraField?.hide ? 'hidden' : ''} mb-5`}
            >
              <span className="font-semibold">{extraField?.userExtraField?.title}</span>
              <span>
                :
                {extraField && extraField.value && (
                  <>
                    {Object.entries(JSON.parse(extraField.value))
                      .filter(([key, value]) => value === true)
                      .map(([key]) => (
                        <span key={key}> {key}, </span>
                      ))}
                  </>
                )}
              </span>
            </div>
          ) : (
            <div
              key={extraField.id}
              className={`${extraField?.userExtraField?.class ?? ''} ${extraField?.userExtraField?.hide ? 'hidden' : ''} mb-5`}
            >
              <span className="font-semibold">{extraField?.userExtraField?.title}</span>
              <span>: {extraField.value}</span>
            </div>
          ))
      )}
    </div>
  );
};

export default ExtraFieldViewUser;
