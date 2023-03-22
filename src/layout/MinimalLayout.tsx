import { type FC, type ReactNode } from 'react';
import { AppBar, Toolbar } from '@mui/material';
import Header from './MainLayout/Header';
interface Props {
  children: ReactNode;
}

// ==============================|| MINIMAL LAYOUT ||============================== //

const MinimalLayout: FC<Props> = ({ children }) => (
  <>
    <AppBar enableColorOnDark position="fixed" color="inherit" className="bg-background" elevation={0}>
      <Toolbar sx={{ p: '10px' }}>
        <Header empty />
      </Toolbar>
    </AppBar>
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
    </main>
  </>
);

export default MinimalLayout;
