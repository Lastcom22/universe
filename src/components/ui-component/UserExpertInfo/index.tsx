import type { User, Category } from '@prisma/client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faGraduationCap } from '@fortawesome/free-solid-svg-icons';
import React from 'react';

interface UserExpertProps {
  user: User & {
    categories: Category[];
  };
}

const UserExpertInfo = ({ user }: UserExpertProps) => {
  return (
    <>
      <div className="rounded border bg-white p-5 shadow-md">
        <div className="flex w-full flex-row">
          <div>
            {user.categories.map((c) => (
              <span className="label-text-xs mr-2 rounded border border-slate-500 p-1 text-gray-800" key={c.id}>
                <FontAwesomeIcon icon={faGraduationCap as IconProp} className="mr-1 pt-1" />
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default UserExpertInfo;
