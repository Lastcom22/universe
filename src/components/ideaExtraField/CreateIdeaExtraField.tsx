import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useState } from "react";
import { ExtraFieldType } from "@prisma/client";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import withSnackbar, { type WithSnackbarProps } from "@/hoc/withSnackbar";
import ExtraFieldsInput from "../ui-component/ExtrraFieldsInputs";

export const typeOptions = () => {
        return [
            {text: ExtraFieldType.STRING,
            value: ExtraFieldType.STRING},
            {text: ExtraFieldType.AUTOCOMPLETE,
            value: ExtraFieldType.AUTOCOMPLETE},
            {text: ExtraFieldType.BOOLEAN,
            value: ExtraFieldType.BOOLEAN},
            {text: ExtraFieldType.NUMBER,
            value: ExtraFieldType.NUMBER},
        ]
    }

const CreateIdeaExtraField = ({ checkPermission, toggleToast }: WithPermissionProps & WithSnackbarProps) => {
    const router = useRouter();

    const [titleIdeaExtraField, setTitleIdeaExtraField] = useState<string>();
    const [identificationIdeaExtraField, setIdentificationIdeaExtraField] = useState<string>();
    const [placeholderIdeaExtraField, setPlaceholderIdeaExtraField] = useState<string>();
    const [descriptionIdeaExtraField, setDescriptionIdeaExtraField] = useState<string>();
    const [optionsValue, setOptionsValue] = useState<string>();
    const [requireIdeaExtraField, setRequireIdeaExtraField] = useState<boolean>();
    const [typeIdeaExtraField, setTypeIdeaExtraField] = useState<ExtraFieldType>();

    const ideaExtraFieldMutation = api.ideaExtraField.create.useMutation();

    const createIdeaExtraField = () => {
        ideaExtraFieldMutation.mutateAsync({
            description: descriptionIdeaExtraField ?? '',
            identification: identificationIdeaExtraField ?? '',
            placeholder: placeholderIdeaExtraField ?? '',
            title: titleIdeaExtraField ?? '',
            required: requireIdeaExtraField ?? false,
            options: optionsValue,
            type: typeIdeaExtraField ?? 'STRING'
        })
        .then((val) => router.push(`/ideaExtraFields/${val.id}/view`))
        .catch((err) => toggleToast(err as string))
    }

    const isAllowed = checkPermission("create_update_idea_extra_fields");

    if(!isAllowed) return <NotAuthorized />

    return(
        <>
            {isAllowed && <ExtraFieldsInput title={titleIdeaExtraField as string} setTitle={(val) => setTitleIdeaExtraField(val as string)}
            identification={identificationIdeaExtraField as string} setIdentification={(val) => setIdentificationIdeaExtraField(val as string)} 
            placeholder={placeholderIdeaExtraField as string} setPlaceholder={(val) => setPlaceholderIdeaExtraField(val as string)}
            options={optionsValue as string} setOptions={(val) => setOptionsValue(val as string)}
            description={descriptionIdeaExtraField as string} setDescription={(val) => setDescriptionIdeaExtraField(val)}
            type={typeIdeaExtraField as ExtraFieldType} setType={(val) => setTypeIdeaExtraField(val as ExtraFieldType)}
            require={requireIdeaExtraField as boolean} setRequire={() => setRequireIdeaExtraField((prev) => !prev)}
            mutation={() => createIdeaExtraField()} />}
        </>
    )
}

export default withSnackbar(withPermission(CreateIdeaExtraField));