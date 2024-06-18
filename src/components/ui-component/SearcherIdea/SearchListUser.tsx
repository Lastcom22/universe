import IdeaComponent from '@/components/ui-component/Idea';
import { type EdgeConfig } from '@/types/edge_config';
import { api } from '@/utils/api';
import { useState } from 'react';
import Pagination from '../Pagination';

function SearchListUser({ userId, settings, draft, fav }: { userId: string; draft?: boolean; fav?: boolean; settings: EdgeConfig }) {
  const [currentPage, setCurrentPage] = useState(0);

  const elementsPerPage = 15;
  const { data, isLoading } = api.ideas.getAll.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    userId,
    draft,
    fav
  });

  const [ideas, totalIdeas] = isLoading ? [[], 0] : data ?? [[], 0];

  const viewing = elementsPerPage * (currentPage + 1);

  return (
    <>
      <div className="grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
        {ideas?.map((idea) => (
          <IdeaComponent key={`idea-${idea.id}`} idea={idea} settings={settings} />
        ))}
      </div>
      <div className="my-10">
        <Pagination
          viewing={viewing > totalIdeas ? totalIdeas : viewing}
          total={totalIdeas}
          elementsPerPage={elementsPerPage}
          currentPage={currentPage}
          isFirst={currentPage === 0}
          isLast={(currentPage + 1) * elementsPerPage >= totalIdeas}
          goToPage={(pageNum: number) => () => setCurrentPage(pageNum)}
          prevPage={() =>
            setCurrentPage((prev) => Math.max(0, prev - 1))
          }
          nextPage={() =>
            setCurrentPage((prev) => Math.min(Math.ceil(totalIdeas / elementsPerPage) - 1, prev + 1))
          }
          firstPage={() => setCurrentPage(0)}
          lastPage={() => setCurrentPage(Math.ceil(totalIdeas / elementsPerPage) - 1)}
        />
      </div>
    </>
  );
}

export default SearchListUser;
