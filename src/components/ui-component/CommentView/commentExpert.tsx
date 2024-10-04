import React from 'react';
import NameWithInitial from '../NameWithInitial';
import Link from 'next/link';

type props = {
  body: string;
  userName: string;
  idUser: string;
  image?: string | null;
};

const ViewCommentExpert = ({ body, userName, idUser, image }: props) => {
  return (
    <div className="my-2 mt-10">
      <div className="flex flex-row">
        <div className="m-1 flex rounded-full text-center text-xl text-white max-sm:py-4">
          <Link href={`../../users/${idUser}/view`}>
            <NameWithInitial image={image} onlyInitial name={userName ?? ''} classSize={`w-16 h-16 ${!image ? 'p-4' : ''}`} />
          </Link>
        </div>
        <div className="w-full rounded border bg-white p-8 text-sm shadow-md">
          <div className="mb-2 flex flex-row">
            <Link href={`../../users/${idUser}/view`}>
              <div className="items-start text-secondary">{userName}</div>
            </Link>
          </div>
          <hr />
          <div className="mt-8">
            <p>{body}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewCommentExpert;
