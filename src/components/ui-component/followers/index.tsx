/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { api } from '@/utils/api';
import Pagination from '../Pagination';
import { useState } from 'react';
import UserCard, { type UserCardProps } from '../UserCard';
import { type EdgeConfig } from '@/types/edge_config';
import { type User } from '@prisma/client';

const FollowerAndFollow = ({ userId, setting, flag }: { userId: string; setting: EdgeConfig; flag: 'following' | 'followers' }) => {
  const [currentPage, setCurrentPage] = useState(0);

  const elementsPerPage = 15;

  const { data: usersData, isLoading } = api.users.getFollower.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    userId,
    flag
  });

  const [users, totalUsers] = isLoading ? [[], 0] : usersData ?? ([[], 0] as any);

  const viewing = elementsPerPage * (currentPage + 1);

  console.log(users);

  return (
    <>
      {flag === 'followers' ? (
        <div className="flex flex-wrap max-sm:flex-col">
          {users?.map((follower: User & { following: UserCardProps['user'] }) => (
            <div key={follower.following.id} className="w-1/4 max-sm:w-full">
              <UserCard key={`user-${follower.following.id}`} user={follower.following} setting={setting} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap max-sm:flex-col">
          {users?.map((follower: User & { follower: UserCardProps['user'] }) => (
            <div key={follower.follower.id} className="w-1/4 max-sm:w-full">
              <UserCard key={`user-${follower.follower.id}`} user={follower.follower} setting={setting} />
            </div>
          ))}
        </div>
      )}
      <div className="my-10">
        <Pagination
          viewing={viewing > totalUsers ? totalUsers : viewing}
          total={totalUsers}
          elementsPerPage={elementsPerPage}
          currentPage={currentPage}
          isFirst={currentPage === 0}
          isLast={(currentPage + 1) * elementsPerPage >= totalUsers}
          goToPage={(pageNum: number) => () => setCurrentPage(pageNum)}
          prevPage={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
          nextPage={() => setCurrentPage((prev) => Math.min(Math.ceil(totalUsers / elementsPerPage) - 1, prev + 1))}
          firstPage={() => setCurrentPage(0)}
          lastPage={() => setCurrentPage(Math.ceil(totalUsers / elementsPerPage) - 1)}
        />
      </div>
    </>
  );
};

export default FollowerAndFollow;
