import { api } from '@/utils/api';

const createIdeaMutation = api.ideaLog.create.useMutation();

const createIdeaLog = async ({ oldFields, newFields, ideaId }: { oldFields: string; newFields: string; ideaId: string }) => {
  createIdeaMutation.mutateAsync({ oldFields, newFields, ideaId });
};

export default createIdeaLog;
