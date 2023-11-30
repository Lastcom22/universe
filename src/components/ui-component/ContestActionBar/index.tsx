import { Tooltip } from "@mui/material";
import { useRouter } from "next/router";
import { api } from '@/utils/api';
import Link from "next/link";
import ButtonCircle from "@/components/ui-component/ButtonCircle";
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { type ContestProps } from "@/components/contest/DetailContest";
import { type IconProp } from "@fortawesome/fontawesome-svg-core";


const ContestActionBar = ({ contest }: { contest: ContestProps }) => {
  const router = useRouter()

  const deleteMutation = api.contest.delete.useMutation();

  const doDelete = (id: string) => {
    deleteMutation.mutateAsync({ id: id }).then(() => router.reload()).catch((err) => console.log(err));
  }

  return (
    <div className="flex w-full flex-col rounded">
      <div className="pt-5 flex flex-row justify-end">
        <Tooltip title="Editar">
          <Link href={`/contests/${contest.id}/update`}>
            <ButtonCircle ideaCardClass="bg-white text-secondary hover:shadow-xl" ideaViewClass={true} onlyOnceClick={false} icon={faPencil as IconProp} active={false} />
          </Link>
        </Tooltip>
        <Tooltip title="Borrar">
          <ButtonCircle ideaCardClass="bg-white text-secondary hover:shadow-xl" onlyOnceClick={false} icon={faTrash as IconProp} active={false} onClick={() => doDelete(contest.id as string)} />
        </Tooltip>

      </div>
    </div>
  );
};

export default ContestActionBar;
