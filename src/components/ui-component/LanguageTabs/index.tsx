import React, { useState } from 'react';
import { Tabs, Tab, IconButton, Menu, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ClearIcon from '@mui/icons-material/Clear';
import type { Language } from '@prisma/client';
import type { SelectInput } from '../SelectWithTitle';
import { a11yProps } from '../TabPanel';

interface LanguageTabProps {
  languageData: Language[] | undefined;
  languageIds: string[];
  languageId: string;
  languageOptions: SelectInput[];
  value: number;
  setValue: (value: number) => void;
  removeLanguage: (id: string) => void;
  setLanguageIds: (value: React.SetStateAction<string[]>) => void;
  ITEM_HEIGHT?: number;
}

const LanguageTabs = ({
  languageData,
  languageIds,
  languageId,
  languageOptions,
  value,
  setValue,
  removeLanguage,
  setLanguageIds,
  ITEM_HEIGHT = 48,
}: LanguageTabProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClickMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const openMenu = Boolean(anchorEl);

  return (
    <Tabs value={value} onChange={(e, newVal) => setValue(newVal as number)}>
      {languageData
        ?.filter((x) => languageIds.includes(x.id))
        .map((lang, i) => (
          <Tab
            key={`${lang.abbreviation}-tab`}
            label={
              <div>
                <span>{lang.name}</span>
                {lang.id !== languageId ? (
                  <IconButton
                    onClick={() => removeLanguage(lang.id)}
                    disabled={i !== value}
                  >
                    <ClearIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                ) : null}
              </div>
            }
            {...a11yProps(i)}
          />
        ))}
      {languageOptions.length > 0 && (
        <IconButton onClick={handleClickMenu}>
          <AddIcon />
        </IconButton>
      )}
      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleCloseMenu}
        slotProps={{
          paper: {
            style: {
              maxHeight: ITEM_HEIGHT * 4.5,
              width: '20ch',
            },
          },
        }}
      >
        {languageOptions.map((lang) => (
          <MenuItem key={lang.value} onClick={() => OnClickNewValue(lang.value)}>
            {lang.text}
          </MenuItem>
        ))}
      </Menu>
    </Tabs>
  );
};

export default LanguageTabs;
