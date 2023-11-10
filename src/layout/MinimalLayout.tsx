import { type FC, type ReactNode } from 'react';
import { AppBar, Toolbar } from '@mui/material';
import Footer from '@/components/ui-component/Footer';
import Header from '@/layout/Header';
interface Props {
  children: ReactNode;
  unauthorized?: boolean;
}

// ==============================|| MINIMAL LAYOUT ||============================== //

const MinimalLayout: FC<Props> = ({ children, unauthorized }) => (
  <>
    <AppBar enableColorOnDark position="fixed" color="inherit" className="bg-white" elevation={0}>
      <Toolbar sx={{ p: '10px' }}>
        <Header empty unauthorized={unauthorized} />
      </Toolbar>
    </AppBar>
    <main className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">{children}</div>
    </main>
    <Footer />
  </>
);

export default MinimalLayout;
