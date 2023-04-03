import Layout from '@/layout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faTriangleExclamation, faFile, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '../Idea';
import { type ReactElement } from 'react';
import { useTranslations } from 'next-intl';
import { Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';

const IdeaDetail = ({idea}: {idea: IdeaView}) => {
	const t = useTranslations('IdeaDetail');
	return (
		<>
			<div className='w-3/4 flex flex-col mr-5'>
				<h2 className="w-1/4 text-xl mb-5">{idea.title}</h2>
				<div className="rounded border shadow-md bg-white p-10 mb-5">
					<p>{idea.description}</p>
				</div>
				{/* if idea has idea extra fields show this box
				
					titulo, tipo, descripcion */}
				<div className="rounded border shadow-md bg-white p-10">
					<div className="mb-5">
						<p>{t("title")} </p>
						<p>{idea.title}</p>
					</div>
					<div className="mb-5">
						<p>{t("type")} </p>
						<p>{idea.category.name}</p>
					</div>
					<div className="mb-5">
						<p>{t("description")} </p>
						<p>{idea.description}</p>
					</div>
				</div>

				<div className='flex flex-row mt-5'>
					<div className="text-xs w-1/2">
						{t("duplicated")} 
						<span className='px-2'><FontAwesomeIcon icon={faCopy} /></span>
					</div>
					<div className="text-xs w-1/2 text-end">
						{t("inappropriate")}
						<span className='px-2'><FontAwesomeIcon icon={faTriangleExclamation} /></span>
					</div>
				</div>
				
				<div className="w-1/3 mt-7">
					<h2 className="mb-2">{t("attachments")} </h2>
					<div className="rounded border shadow-md bg-white p-3">
					<FontAwesomeIcon icon={faFile} />
					{t("attachments")} 
					</div>
				</div>

				<Accordion>
					<AccordionSummary
					expandIcon={<FontAwesomeIcon icon={faChevronDown} />}
					aria-controls="panel1a-content"
					id="panel1a-header"
					>
					<Typography>Evaluaciones de viabilidad</Typography>
					</AccordionSummary>
					<AccordionDetails>
					<Typography>
						Aún no hay evaluaciones
					</Typography>
					</AccordionDetails>
				</Accordion>
			</div>
		</>
	);
};

export default IdeaDetail;