import { useTranslations } from 'next-intl';
import SelectWithTitle, { type SelectInput } from '../SelectWithTitle';
import { FormControl, FormControlLabel, Grid, Radio, RadioGroup, Typography, useMediaQuery, useTheme } from '@mui/material';
import TitleRequired from '../TitleRequired';

type props = {
  categories: SelectInput[];
  setCategory: (val: string) => void;
  select: boolean;
  value?: string;
  ref?: React.ForwardedRef<HTMLSelectElement>;
  update?: boolean;
};

const InputCategory = ({ categories, setCategory, select, value, ref, update }: props) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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
              onChange={(e) => setCategory(e.target.value)}
            >
              <Grid container>
                {categories.map((c) => (
                  <Grid item xs={isMobile ? 12 : 4} key={c.value}>
                    <FormControlLabel value={c.value} control={<Radio />} label={<Typography className="text-sm">{c.text}</Typography>} />
                  </Grid>
                ))}
              </Grid>
            </RadioGroup>
          </FormControl>
        </>
      )}
    </>
  );
};

export default InputCategory;
