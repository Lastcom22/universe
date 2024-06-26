import IdeaComponent from '@/components/ui-component/Idea';
import { type IdeaView } from '@/components/ui-component/Idea';
import { type EdgeConfig } from '@/types/edge_config';
import { type Tags } from '@prisma/client';

function SearchList({
  filteredIdeas,
  settings
}: {
  filteredIdeas: (IdeaView & {tag: Tags | null})[] | undefined;
  settings: EdgeConfig,
}) {
  return (
    <div className="grid w-full grid-cols-1 gap-x-4 gap-y-12 p-3 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0">
      {filteredIdeas?.map((idea) => (
          <IdeaComponent key={`idea-${idea.id}`} idea={idea} settings={settings} />
        ))}
    </div>
  );
}

export default SearchList;
