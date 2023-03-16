import { type FC, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

// ==============================|| MINIMAL LAYOUT ||============================== //

const MinimalLayout: FC<Props> = ({ children }) => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b">
    <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">
      {children}
    </div>
  </main>
);

export default MinimalLayout;
