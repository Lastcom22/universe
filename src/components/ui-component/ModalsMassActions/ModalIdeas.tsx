import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { CircularProgress, Menu, MenuItem } from '@mui/material';
import { api } from '@/utils/api';
import SelectWithTitle from '../SelectWithTitle';
import { useRouter } from 'next/router';

export default function FormDialog({ idsSelect }: { idsSelect: string[] }) {
  const { data: lifeCycleData, isLoading: isLoadingLifeCycle } = api.lifeCycle.getAll.useQuery();
  const [lifeCycle, setLifeCycle] = React.useState('');

  const { data: categories, isLoading: isLoadingCategories } = api.category.getAll.useQuery();
  const [category, setCategory] = React.useState('');

  const { data: room, isLoading: isLoadingRoom } = api.room.getAll.useQuery({});
  const [roomId, setRoomId] = React.useState('');
  const [rooms, totalRooms] = isLoadingRoom ? [[], 0] : room ?? [[], 0];
  console.log(totalRooms);

  const { data: tagData, isLoading: tagLoading } = api.tag.getAll.useQuery();
  const [tag, setTag] = React.useState('');

  const { data: contest, isLoading: isLoadingContest } = api.contest.getAll.useQuery({});
  const [contestId, setContestId] = React.useState('');

  const changeStatus = api.ideas.updateStateMass.useMutation();
  const changeCategory = api.ideas.updateCategoryMass.useMutation();
  const changeRoom = api.ideas.updateRoomMass.useMutation();
  const changeTag = api.ideas.updateTagMass.useMutation();
  const updateContestMass = api.ideas.updateContestMass.useMutation();
  const DeleteIdeaMass = api.ideas.DeleteIdeaMass.useMutation();

  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const anchorEl = React.useRef(null);
  const [open, setOpen] = React.useState(false);
  const handleClick = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  const [openState, setOpenState] = React.useState(false);
  const [openCategory, setOpenCategory] = React.useState(false);
  const [openNewRoom, setOpenNewRoom] = React.useState(false);
  const [openDeleteRoom, setOpenDeleteRoom] = React.useState(false);
  const [openTags, setOpenTags] = React.useState(false);
  const [openDelTags, setOpenDelTags] = React.useState(false);

  const [openContest, setOpenContest] = React.useState(false);
  const [openDelContest, setOpenDelContest] = React.useState(false);

  const [openDeleteIdea, setOpenDeleteIdeas] = React.useState(false);

  const HandelStatus = () => {
    setLoading(true);
    changeStatus
      .mutateAsync({
        idIdeas: idsSelect,
        idStatus: lifeCycle
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandelCategory = () => {
    setLoading(true);
    changeCategory
      .mutateAsync({
        idIdeas: idsSelect,
        idCategory: category
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandelRoom = (action: boolean) => {
    setLoading(true);
    changeRoom
      .mutateAsync({
        idIdeas: idsSelect,
        idRoom: roomId,
        deleteRoom: action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandelTag = (action: boolean) => {
    setLoading(true);
    changeTag
      .mutateAsync({
        idIdeas: idsSelect,
        idTags: tag,
        deleteTag: action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandelContes = (action: boolean) => {
    setLoading(true);
    updateContestMass
      .mutateAsync({
        idIdeas: idsSelect,
        idContest: contestId,
        deleteContest: action
      })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const HandelDeleteIdea = () => {
    setLoading(true);
    DeleteIdeaMass.mutateAsync({
      idIdeas: idsSelect
    })
      .then(() => router.reload())
      .catch((err) => console.log(err));
  };

  const handelmenuRoom = (action: boolean) => {
    setOpenNewRoom(true);
    setOpenDeleteRoom(action);
  };

  const handelmenuTags = (action: boolean) => {
    setOpenTags(true);
    setOpenDelTags(action);
  };

  const handelmenuContest = (action: boolean) => {
    setOpenContest(true);
    setOpenDelContest(action);
  };

  return (
    <React.Fragment>
      <Button variant="text" disabled={idsSelect.length <= 0} ref={anchorEl} onClick={handleClick} endIcon={<ArrowDropDownIcon />}>
        ACCIONES EN MASA
      </Button>
      <Menu
        anchorEl={anchorEl.current}
        open={open}
        disablePortal
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        onClose={handleClose}
      >
        <MenuItem onClick={() => setOpenState(true)}>Cambio de estado</MenuItem>
        <MenuItem onClick={() => setOpenCategory(true)}>Cambiar Categoria</MenuItem>
        <MenuItem onClick={() => handelmenuRoom(false)}>Meter a una sala</MenuItem>
        <MenuItem onClick={() => handelmenuRoom(true)}>Expulsar de sala</MenuItem>
        <MenuItem onClick={() => handelmenuTags(false)}>añadir tags</MenuItem>
        <MenuItem onClick={() => handelmenuTags(true)}>delete tags</MenuItem>
        <MenuItem onClick={() => handelmenuContest(false)}>añadir contest</MenuItem>
        <MenuItem onClick={() => handelmenuContest(true)}>delete contest</MenuItem>
        <MenuItem onClick={() => setOpenDeleteIdeas(true)}>delete</MenuItem>
      </Menu>

      <Dialog disablePortal open={openState} onClose={() => setOpenState(false)}>
        <DialogTitle>¿Seguro que quieres hacer esto?</DialogTitle>
        <DialogContent>
          {!isLoadingLifeCycle && (
            <>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-status"
                className="mt-1 text-xs"
                value={lifeCycle}
                onChange={(val) => setLifeCycle(val)}
                options={lifeCycleData?.map((lc) => ({ text: lc.name, value: lc.id })) ?? []}
                label={'status'}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenState(false)}>Cancel</Button>
          <Button onClick={HandelStatus} disabled={!lifeCycle}>
            Guardar
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openCategory} onClose={() => setOpenCategory(false)}>
        <DialogTitle>¿Seguro que quieres hacer esto?</DialogTitle>
        <DialogContent>
          {!isLoadingCategories && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={category}
                options={categories?.map((c) => ({ text: c.name, value: c.id })) ?? []}
                label={'category'}
                onChange={(val) => setCategory(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCategory(false)}>Cancel</Button>
          <Button onClick={HandelCategory} disabled={!category}>
            Guardar
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openNewRoom} onClose={() => setOpenNewRoom(false)}>
        <DialogTitle>¿Seguro que quieres hacer esto?</DialogTitle>
        <DialogContent>
          {!isLoadingRoom && !openDeleteRoom && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={roomId}
                options={rooms?.map((r) => ({ text: r.roomInfo[0]?.name ?? '', value: r.id })) ?? []}
                label={'Room'}
                onChange={(val) => setRoomId(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenNewRoom(false)}>Cancel</Button>
          <Button onClick={() => HandelRoom(openDeleteRoom)} disabled={openDeleteRoom ? false : !roomId}>
            Guardar
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openTags} onClose={() => setOpenTags(false)}>
        <DialogTitle>¿Seguro que quieres hacer esto?</DialogTitle>
        <DialogContent>
          {!tagLoading && !openDelTags && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={tag}
                options={tagData?.map((t) => ({ text: t.name, value: t.id })) ?? []}
                label={'tags'}
                onChange={(val) => setTag(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTags(false)}>Cancel</Button>
          <Button onClick={() => HandelTag(openDelTags)} disabled={openDelTags ? false : !tag}>
            Guardar
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openContest} onClose={() => setOpenContest(false)}>
        <DialogTitle>¿Seguro que quieres hacer esto?</DialogTitle>
        <DialogContent>
          {!isLoadingContest && !openDelContest && (
            <div>
              <SelectWithTitle
                containerClassName="mb-0"
                id="select-category"
                value={contestId}
                options={contest?.map((t) => ({ text: t.contestInfo[0]?.title ?? '', value: t.id })) ?? []}
                label={'Contest'}
                onChange={(val) => setContestId(val)}
              />
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenContest(false)}>Cancel</Button>
          <Button onClick={() => HandelContes(openDelContest)} disabled={openDelContest ? false : !contestId}>
            Guardar
          </Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>

      <Dialog disablePortal open={openDeleteIdea} onClose={() => setOpenDeleteIdeas(false)}>
        <DialogTitle>¿Seguro que quieres hacer esto?</DialogTitle>
        <DialogContent></DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteIdeas(false)}>Cancel</Button>
          <Button onClick={HandelDeleteIdea}>Guardar</Button>
          {loading && <CircularProgress className="text-blue-300" size={20} />}
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
