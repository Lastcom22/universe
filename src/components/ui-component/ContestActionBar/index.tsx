import { Tooltip } from "@mui/material";
import Link from "next/link";
import ButtonCircle from "@/components/ui-component/ButtonCircle";
import { faPencil } from '@fortawesome/free-solid-svg-icons';
import { type ContestProps } from "@/components/contest/DetailContest";
import { type IconProp } from "@fortawesome/fontawesome-svg-core";


const ContestActionBar = ({ contest }: { contest: ContestProps }) => {
  return (
    <div className="flex w-full flex-col rounded">
      <div className="pt-5 flex flex-row justify-end">
        <Tooltip title="Editar">
          <Link href={`/contests/${contest.id}/update`}>
            <ButtonCircle ideaCardClass="bg-white text-secondary hover:shadow-xl" ideaViewClass={true} onlyOnceClick={false} icon={faPencil as IconProp} active={false} />
          </Link>
        </Tooltip>
      </div>
    </div>
  );
};

export default ContestActionBar;
