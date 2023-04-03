import Layout from '@/layout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '../Idea';
import { useTranslations } from 'next-intl';
import { Accordion, AccordionSummary, AccordionDetails, Typography } from '@mui/material';
import Button from '../Button';

const IdeaEvaluations = ({idea}: {idea: IdeaView}) => {
	const t = useTranslations('IdeaEvaluations');
	return (
		<>
            <div className='mb-5'>
                <Accordion>
                    <AccordionSummary expandIcon={<FontAwesomeIcon icon={faChevronDown} />}
                        aria-controls="panel1a-content"
                        id="panel1a-header"
                    >
                        <Typography className='font-semibold'>{t("title-evaluation-viability")}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <div className='flex justify-end'>
                            <Button primary label={t("button-average-score")}/>
                        </div>
                        
                        <Typography>
                        Aún no hay evaluaciones
                        </Typography>
                    </AccordionDetails>
                </Accordion>
            </div>
            <div>
                <Accordion>
                    <AccordionSummary expandIcon={<FontAwesomeIcon icon={faChevronDown} />}
                        aria-controls="panel1a-content"
                        id="panel1a-header"
                    >
                        <Typography className='font-semibold'>{t("title-evaluation-technical")}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <div className='flex justify-end'>
                            <Button primary label={t("button-average-score")}/>
                        </div>
                        <Typography>
                        Aún no hay evaluaciones
                        </Typography>
                    </AccordionDetails>
                </Accordion>
            </div>
		</>
	);
};

export default IdeaEvaluations;