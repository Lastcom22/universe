import { Avatar, Chip, ClickAwayListener, Paper, Popper, Stack } from '@mui/material';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useRef, useState } from "react";

const ProfileSection = () => {
	const [open, setOpen] = useState(false)
	const {data} = useSession()

	const user = data?.user

	/**
   * anchorRef is used on different components and specifying one type leads to other components throwing an error
   * */
	const anchorRef = useRef<HTMLDivElement>(null);
	const handleLogout = () => {
		signOut().catch((err) => console.error(err))
	}

	const handleClose = (event: React.MouseEvent<HTMLDivElement> | MouseEvent | TouchEvent) => {
		if (anchorRef.current && anchorRef.current.contains(event.target as Node)) {
			return;
		}
		setOpen(false);
	} 
	const handleToggle = () => {
		setOpen((prevOpen) => !prevOpen)
	}
	const prevOpen = useRef(open);
	
	useEffect(() => {
		if (prevOpen.current === true && open === false) {
			anchorRef.current?.focus();
		}
		prevOpen.current = open
	}, [open])

	return (
		<>
			<Avatar
				src={user?.image ?? ""}
				sx={{
					margin: '8px 0 8px 8px !important',
					cursor: 'pointer',
					borderRadius: '27px',
					transition: 'all .2s ease-in-out',		
				}}
				ref={anchorRef}
				aria-controls={open ? 'menu-list-grow' : undefined}
				aria-haspopup ='true'
				color='inherit'
				onClick={handleToggle}
			/>
			<Popper
				placement='bottom-end'
				open={open}
				anchorEl={anchorRef.current}
				role={undefined}
				transition
				disablePortal
				modifiers={[
					{
						name: 'offset',
						options: {
							offset: [0, 14]
						}
					}
				]}
			>
				{({TransitionProps}) => (
					<ClickAwayListener onClickAway={handleClose}>
						<Paper>
							{open && (
								<Stack>
									<p>Hola</p>
								</Stack>
							)}
						</Paper>
					</ClickAwayListener>
				)}
			</Popper>
		</>
	)
}

export default ProfileSection