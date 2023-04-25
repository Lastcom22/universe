import { useTranslations } from 'next-intl';

interface AdviceTagProps{
    error_msg?:string
}

export const AdviceTag = ({error_msg} : AdviceTagProps) => {
  const t = useTranslations('Contest');
  return (
    <>
      <div className={`flex w-full flex-row justify-between rounded-md border-l-[6px] border-primary bg-neutral-200 py-4`}>
        <div className="flex-1">
          <p className="ml-4">
            {error_msg}
          </p>
        </div>
      </div>
    </>
  );
};

export default AdviceTag;
