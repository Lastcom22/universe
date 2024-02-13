/* eslint-disable @typescript-eslint/no-misused-promises */
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import { useRouter } from 'next/router';

const CommentsPublicSeccion = ({ ideaId }: { ideaId: string }) => {
  const t = useTranslations('IdeaComment');
  const router = useRouter();
  return (
    <>
      <h2 className="mb-5 mt-9 w-1/4 text-xl">{t('comment-title')}</h2>

      <div className="rounded-md p-6 shadow-md">
        <div className="flex justify-between">
          <p>{t('publicCommentsTitle')}</p>
          <div>
            <Button
              classButton="text-white"
              label={t('singIn')}
              onClick={() => router.push(`/login?redirect_to=ideas/${ideaId}/view`).then(() => router.reload())}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default CommentsPublicSeccion;
