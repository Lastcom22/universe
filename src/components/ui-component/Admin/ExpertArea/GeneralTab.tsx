/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { useTranslations } from 'next-intl';
import { type FullIdea } from './RevisionModal';
import { api } from '@/utils/api';
import { useEffect, useState } from 'react';
import Button from '@/components/ui-component/Button';
import Loader from '@/components/ui-component/Loader';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';

const GeneralTab = ({ idea, updateIdea }: { idea: FullIdea, updateIdea: (idea: FullIdea) => void}) => {
    const t = useTranslations('AdminExpertArea');
    const { data: categories, isLoading: isLoadingCategories } = api.category.getAll.useQuery();
    const { data: lifeCycleData, isLoading: isLoadingLifeCycle } = api.lifeCycle.getAll.useQuery();
    const update = api.ideas.update.useMutation();
    const [category, setCategory] = useState(idea?.categoryId ?? '');
    const [lifeCycle, setLifeCycle] = useState(idea.statusId ?? '');
    const [loading, setLoading] = useState(false)
  
    useEffect(() => {
      setCategory(idea?.categoryId ?? '');
    }, [idea]);
  
    const doSave = () => {
      setLoading(true)
      update.mutateAsync({
        id: idea.id,
        statusId: lifeCycle,
        categoryId: category,
        createdById: idea.createdById
      })
      .then(() => {
        updateIdea({
          ...idea, 
          statusId: lifeCycle, 
          status: lifeCycleData!.find((lcd) => lcd.id === lifeCycle)!,
          categoryId: category,
          category: categories!.find((ct) => ct.id === category)!
        })
      })
      .catch((err) => {
        console.log(err)
      }).finally(() => {
        setLoading(false)
      })
    }
  
    return (
      <>
        <h2>{t('modify')}</h2>
        <div>
          {!isLoadingCategories && (
            <SelectWithTitle
              id="select-category"
              value={category}
              options={categories?.map((c) => ({ text: c.name, value: c.id })) ?? []}
              label={t('category')}
              onChange={(val) => setCategory(val)}
            />
          )}
        </div>
        <div>
          {!isLoadingLifeCycle && (
            <SelectWithTitle
              id="select-status"
              value={lifeCycle}
              onChange={(val) => setLifeCycle(val)}
              options={lifeCycleData?.map((lc) => ({ text: lc.name, value: lc.id })) ?? []}
              label={t('status')}
            />
          )}
        </div>
        {loading && <Loader />}
        <Button disabled={loading} label={t('save')} onClick={doSave} />
      </>
    );
  };
  export default GeneralTab;