import { useTranslations } from 'next-intl';
import SelectWithTitle, { type SelectInput } from '../SelectWithTitle';
import { FormControl, FormControlLabel, Radio, RadioGroup } from '@mui/material';
import TitleRequired from '../TitleRequired';

type props = {
    categories: SelectInput[];
    setCategory: (val: string) => void;
    select: boolean;
    value?: string;
    ref?: React.ForwardedRef<HTMLSelectElement>
    update?: boolean;
};

const InputCategory = ({ categories, setCategory, select, value, ref, update }: props) => {
    const t = useTranslations(update ? 'UpdateIdea' : 'CreateIdea');
    return (
        <>
            {select ? (
                <SelectWithTitle
                    title={t('category.title')}
                    required={true}
                    value={value}
                    ref={ref}
                    onChange={(val) => setCategory(val)}
                    className="rounded-md border-2 px-4 focus:outline-none"
                    id="Category-select"
                    options={categories}
                    subtitle={t('category.subtitle')}
                />
            ) : (
                <>
                    <FormControl>
                    <TitleRequired title={t('category.title')} required={true} />
                        <RadioGroup
                            aria-labelledby="demo-radio-buttons-group-label"
                            name="radio-buttons-group"
                            value={value}
                            ref={ref}
                            onChange={(e)=>  setCategory(e.target.value)}
                        >
                            {
                               categories.map((c)=> (
                                <FormControlLabel key={c.value} value={c.value} control={<Radio />} label={c.text} />
                               )) 
                            }
                           
                        </RadioGroup>
                    </FormControl>
                </>
            )}
        </>
    );
};

export default InputCategory;
