import Head from 'next/head';
import { api } from '@/utils/api';
import type { ReactElement } from 'react';
import Layout from '@/layout';
import Loader from '@/components/ui-component/Loader';
import Image from 'next/image';
import Button from '@/components/ui-component/Button';

const Home = () => {
  const users = api.example.getAll.useQuery();
  if (users.isLoading) {
    return <Loader />;
  }
  return (
    <>      
      <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem]">Universe</h1>
      
      <div className="flex flex-col items-center gap-2">
        <Button primary label={"Primario"}/>
        <Button label={"Ver todos los informes"}/>
        <p className="text-xl">
          {users.data?.map((item) => {
            return (
              <p key={`user-${item.id}`}>
                {item.name} - {item.email}
              </p>
            );
          })}
        </p>
      </div>
    </>
  );
};

Home.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export default Home;
