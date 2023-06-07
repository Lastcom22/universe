import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { ExtraFieldType, IdeaExtraField } from "@prisma/client";
import NotAuthorized from "../ui-component/NotAuthorized";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import ExtraFieldsInput from "../ui-component/ExtrraFieldsInputs";

const EditIdeaExtraField = ({ ideaExtraField, checkPermission }: {ideaExtraField: IdeaExtraField} & WithPermissionProps) => {
    const router = useRouter();

    const [titleIdeaExtraField, setTitleIdeaExtraField] = useState<string>(ideaExtraField?.title ?? '');
    const [identificationIdeaExtraField, setIdentificationIdeaExtraField] = useState<string>(ideaExtraField?.identification ?? '');
    const [placeholderIdeaExtraField, setPlaceholderIdeaExtraField] = useState<string>(ideaExtraField?.placeholder ?? '');
    const [descriptionIdeaExtraField, setDescriptionIdeaExtraField] = useState<string>(ideaExtraField?.description ?? '');
    const [requireIdeaExtraField, setRequireIdeaExtraField] = useState<boolean>(ideaExtraField?.required ?? false);
    const [optionsValue, setOptionsValue] = useState<string>(ideaExtraField?.options ?? '');
    const [typeIdeaExtraField, setTypeIdeaExtraField] = useState<ExtraFieldType>(ideaExtraField?.type ?? ExtraFieldType.STRING);

    useEffect(() => {
        if(ideaExtraField) {
            setTitleIdeaExtraField(ideaExtraField?.title)
            setIdentificationIdeaExtraField(ideaExtraField?.identification)
            setPlaceholderIdeaExtraField(ideaExtraField?.placeholder ?? '')
            setDescriptionIdeaExtraField(ideaExtraField?.description)
            setRequireIdeaExtraField(ideaExtraField?.required)
            setOptionsValue(ideaExtraField?.options ?? '')
            setTypeIdeaExtraField(ideaExtraField?.type)
        }
    }, [ideaExtraField])

    const ideaExtraFieldMutation = api.ideaExtraField.edit.useMutation();

    const editIdeaExtrEdit = () => {
        ideaExtraFieldMutation.mutateAsync({
            id: ideaExtraField.id,
            description: descriptionIdeaExtraField ?? '',
            identification: identificationIdeaExtraField ?? '',
            placeholder: placeholderIdeaExtraField ?? '',
            title: titleIdeaExtraField ?? '',
            required: requireIdeaExtraField ?? false,
            type: typeIdeaExtraField ?? ExtraFieldType.STRING
        })
        .then((val) => router.push(`/ideaExtraFields/${val.id}/view`).catch((err) => console.log(err)))
        .catch((err) => console.log(err))
    }

    const isAllowed = checkPermission("create_update_idea_extra_fields");

    return(
        <>
            {!isAllowed && <NotAuthorized/>}
            {isAllowed && <ExtraFieldsInput title={titleIdeaExtraField as string} setTitle={(val) => setTitleIdeaExtraField(val as string)}
            identification={identificationIdeaExtraField as string} setIdentification={(val) => setIdentificationIdeaExtraField(val as string)} 
            placeholder={placeholderIdeaExtraField as string} setPlaceholder={(val) => setPlaceholderIdeaExtraField(val as string)}
            options={optionsValue as string} setOptions={(val) => setOptionsValue(val as string)}
            description={descriptionIdeaExtraField as string} setDescription={(val) => setDescriptionIdeaExtraField(val)}
            type={typeIdeaExtraField as ExtraFieldType} setType={(val) => setTypeIdeaExtraField(val as ExtraFieldType)}
            require={requireIdeaExtraField as boolean} setRequire={() => setRequireIdeaExtraField((prev) => !prev)}
            mutation={() => editIdeaExtrEdit()} />}
        </>
    )
}

export default withPermission(EditIdeaExtraField);