import Chip from '@mui/material/Chip';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import { Tooltip } from '@mui/material';
import HelpRoundedIcon from '@mui/icons-material/HelpRounded';

type ChipData = {
  label: string;
  count?: number;
};

type SectionTagsProps = {
  title: string;
  TooltipTex: string;
  type: string;
  chipData: ChipData[];
};

const SectionTags: React.FC<SectionTagsProps> = ({ title, chipData, TooltipTex, type }) => {
  return (
    <div>
      <div className="flex items-center space-x-2">
        <h3>{title}</h3>
        <Tooltip title={TooltipTex} placement="top-end" arrow>
          <HelpRoundedIcon className="text-lg text-gray-500" />
        </Tooltip>
      </div>
      <div className="border-1 flex flex-wrap space-x-2 space-y-2 border border-solid p-4">
        {chipData.map((chip, index) => (
          <Tooltip  key={index} title={`${chip.count|| 0} ${type}`} placement="top-end" arrow>
          <Chip
            label={`${chip.label} (${chip.count || 0})`}
            icon={<LocalOfferIcon color="inherit" />}
            sx={{ color: 'white' }}
            className="bg-primary"
          />
          </Tooltip>
        ))}
      </div>
    </div>
  );
};

export default SectionTags;
