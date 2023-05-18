import { Tooltip } from "@mui/material";
import Link from "next/link";
import ButtonCircle from "@/components/ui-component/ButtonCircle";
import { faPencil } from '@fortawesome/free-solid-svg-icons';


const ContestActionBar = () => {
  return (
    <div className="flex w-full flex-col rounded">
      <div className="pt-5 flex flex-row justify-end">
        <Tooltip title="Editar">
          <Link href={'/admin'}>
            <ButtonCircle onlyOnceClick={false} icon={faPencil} active={false} />
          </Link>
        </Tooltip>
      </div>
    </div>
  );
};

export default ContestActionBar;
