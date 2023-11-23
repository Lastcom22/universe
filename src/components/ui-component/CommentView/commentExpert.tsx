import React from 'react';
import NameWithInitial from '../NameWithInitial';

type props = {
  body: string;
  userName: string;
};

const ViewCommentExpert = ({ body, userName }: props) => {
  return (
    <div className="mt-10 my-2">
      <div className="flex flex-row">
        <div className="m-1 rounded-full  text-center text-xl text-white max-sm:py-4">
          <NameWithInitial onlyInitial name={userName ?? ''} />
        </div>
        <div className="w-full rounded border bg-white p-8 text-sm shadow-md">
          <div className="mb-2 flex flex-row">
            <div className="items-start text-secondary">{userName}</div>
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
