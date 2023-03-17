import Header from './Header';
import { AppBar, Toolbar } from '@mui/material';
import { type FC, type ReactNode } from 'react';

const MainLayout: FC<{ children: ReactNode }> = ({ children }) => {
	
  return (
    <div className='max-w-6xl m-auto'>
			<AppBar enableColorOnDark position='fixed' color="inherit" elevation={0}>
				<Toolbar sx={{p: '10px'}}>
					<Header/>
				</Toolbar>
			</AppBar>
      <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b">
        <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
      </main>
    </div>
  );
};

export default MainLayout;
