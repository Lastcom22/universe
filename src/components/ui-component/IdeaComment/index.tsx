import Layout from '@/layout';
import Button from '../Button';
import { TextField } from '@mui/material';
import { useTranslations } from 'next-intl';
import { IdeaView } from '../Idea';

const IdeaComment = ({idea}: {idea: IdeaView}) => {
    const t = useTranslations('IdeaComment');

    return (
        <div className="mt-10">
            <h2 className="w-1/4 text-xl mb-5">{t("comment-title")}</h2>
            <div className="rounded border shadow-md bg-white p-5">
              <div className="flex flex-row">
                  <TextField className="w-3/4" placeholder={"Mi opinion sobre la idea es...."} />
                <div className="w-1/4 bg-blue-100 border-t border-b border-blue-500 decoration-cyan-300 px-4 py-3 ml-3" role="alert">
                    <p className="font-bold">Informational message</p>
                    <p className="text-sm">Some additional text to explain said message.</p>
                </div>
              </div>
              <div className="w-3/4 text-right">
                <Button label="Enviar comentario" />
              </div>
            </div>
        </div>
    );
};

export default IdeaComment;
