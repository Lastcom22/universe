import { api } from '@/utils/api';
import { useState } from 'react';
import Pagination from '../Pagination';
import CommentView, { type CommentIdeaView } from '../CommentView';
import { type EdgeConfig } from '@/types/edge_config';

const ListCommentsByUser = ({ userId, setting }: { userId: string; setting: EdgeConfig }) => {
  const [currentPage, setCurrentPage] = useState(0);

  const elementsPerPage = 15;

  const { data, isLoading } = api.comment.getCommentsUser.useQuery({
    take: elementsPerPage,
    skip: currentPage * elementsPerPage,
    userId
  });

  const { comments, totalComments } = !isLoading && data ? data : { comments: [], totalComments: 0 };

  const viewing = elementsPerPage * (currentPage + 1);

  return (
    <>
      {comments.map((comment) => (
        <CommentView key={`comments-${comment.id}`} comment={comment as CommentIdeaView} settings={setting} />
      ))}
      <div className="my-10">
        <Pagination
          viewing={viewing > totalComments ? totalComments : viewing}
          total={totalComments}
          elementsPerPage={elementsPerPage}
          currentPage={currentPage}
          isFirst={currentPage === 0}
          isLast={(currentPage + 1) * elementsPerPage >= totalComments}
          goToPage={(pageNum: number) => () => setCurrentPage(pageNum)}
          prevPage={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
          nextPage={() => setCurrentPage((prev) => Math.min(Math.ceil(totalComments / elementsPerPage) - 1, prev + 1))}
          firstPage={() => setCurrentPage(0)}
          lastPage={() => setCurrentPage(Math.ceil(totalComments / elementsPerPage) - 1)}
        />
      </div>
    </>
  );
};

export default ListCommentsByUser;
