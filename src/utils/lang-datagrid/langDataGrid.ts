import useUserLanguage from '@/hooks/useUserLanguage';
import { esES, enUS, itIT } from '@mui/x-data-grid';

const LangDataGrid = () => {
  const langUser = useUserLanguage();

  const getLocaleText = () => {
    switch (langUser[1]) {
      case 'ES':
        return esES.components.MuiDataGrid.defaultProps.localeText;
      case 'IT':
        return itIT.components.MuiDataGrid.defaultProps.localeText;
      default:
        return enUS.components.MuiDataGrid.defaultProps.localeText;
    }
  };

  return getLocaleText();
};

export default LangDataGrid;
