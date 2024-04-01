import { FormControl, FormControlLabel, Radio, RadioGroup } from '@mui/material';
import TitleRequired from '../TitleRequired';
import { useTranslations } from 'next-intl';
import { type IdeaType } from '@prisma/client';

type props = {
  update: boolean;
  setType: (value: IdeaType) => void;
  value: string;
};

const InputTypeIdea = ({ update, value, setType }: props) => {
  const t = useTranslations(update ? 'UpdateIdea.type' : 'CreateIdea.type');
  const types = [
    { value: 'IDEA', text: 'idea' },
    { value: 'POSITIVE', text: 'positive' },
    { value: 'IMPROVABLE', text: 'improvable' }
  ];
  return (
    <>
      <FormControl className="my-5">
        <TitleRequired title={t('title')} required={true} />
        <RadioGroup
          value={value}
          onChange={(e) => setType(e.target.value as IdeaType)}
          aria-labelledby="demo-radio-buttons-group-label"
          name="radio-buttons-group"
        >
          {types.map((type) => (
            <>
              <FormControlLabel value={type.value} control={<Radio />} label={t(type.text)} />
            </>
          ))}
        </RadioGroup>
      </FormControl>
    </>
  );
};

export default InputTypeIdea;
