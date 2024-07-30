/* eslint-disable react-hooks/exhaustive-deps */
import { type IdeaType, type IdeaExtraField, ExtraFieldType } from "@prisma/client"
import ExtraFieldDisplay from "../ui-component/ExtraFieldDisplay"
import { useEffect, useState, type SetStateAction } from "react";
import { type ExtraFields } from "./UpdateIdea";
import { type IdeaView } from "../ui-component/Idea";

const ExtraFieldUpdateRepsol = ({ idea, ideaExtraFields, setExtraField, extraField, type }: { ideaExtraFields?: IdeaExtraField[]; idea: IdeaView; setExtraField: (value: SetStateAction<ExtraFields[]>) => void; extraField: ExtraFields[]; type: IdeaType }) => {
  const extraFieldTypeIdea = ['8', '16', '18', '20', '22', '24'];
  const extraFieldTypeExperience = ['5', '6', '7'];

  const [extraFileFilter, setExtraFileFilter] = useState<IdeaExtraField[]>([]);

  useEffect(() => {
    const initialFilter = (type === 'IMPROVABLE' || type === 'POSITIVE') 
      ? ideaExtraFields?.filter((e) => extraFieldTypeExperience.includes(e.id)) 
      : ideaExtraFields?.filter((e) => extraFieldTypeIdea.includes(e.id));
    setExtraFileFilter(initialFilter ?? []);
  }, [type, ideaExtraFields]);

  const handleAddExtraField = (fieldId: string) => {
    if (ideaExtraFields && fieldId) {
      const newField = ideaExtraFields.find((x) => x.identification === fieldId);
      const findInState = extraFileFilter.find((x)=> x.id === newField?.id);

      if (newField && !findInState) {
        setExtraFileFilter((prevFields) => {
            const updatedFields = [...prevFields, newField];
            updatedFields.sort((a, b) => a.position - b.position);
            return updatedFields;
          });
      }
    }
  };

  return (
    <div className="mb-2 border-b">
      {extraFileFilter.map((extra) => (
         <ExtraFieldDisplay
         options={extra.options ?? ''}
         id={extra.id}
         descripcion={extra.description}
         key={`extraField-${extra.id}`}
         type={extra.type}
         title={extra.title}
         require={extra.required}
         onAddExtraField={handleAddExtraField}
         onChange={(val) =>
           setExtraField(
             (prev) =>
               [
                 ...prev.filter((it) => it.ideaExtraFieldId !== extra.id),
                 {
                   ideaExtraFieldId: extra.id,
                   id: idea.valueExtraField?.find((item) => item.ideaExtraFieldId === extra.id)?.id,
                   ideaId: idea.id,
                   value: val as string,
                   type: extra.type === ExtraFieldType.STRING ? ExtraFieldType.STRING : ExtraFieldType.NUMBER
                 }
               ] as ExtraFields[]
           )
         }
         placeholder={extra.placeholder ?? ''}
         value={extraField.find((it) => it.ideaExtraFieldId === extra.id)?.value ?? ''}
       />
      ))}
    </div>
  );
};

export default ExtraFieldUpdateRepsol;
