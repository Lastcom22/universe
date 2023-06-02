import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import InputText from '../ui-component/InputText';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { Checkbox, FormControlLabel } from "@mui/material";
import Button from '@/components/ui-component/Button';
import SelectWithTitle from "../ui-component/SelectWithTitle";
import { ExtraFieldType } from "@prisma/client";

const EditIdeaExtraField = () => {
    const router = useRouter();

    const ideaExtraFieldId = router.query.id as string

    const {data: ideaExtraFieldData} = api.ideaExtraField.get.useQuery({ id: ideaExtraFieldId})

    const typeOptions = useMemo(() => {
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
    }, [])

    const [titleIdeaExtraField, setTitleIdeaExtraField] = useState<string>(ideaExtraFieldData?.title ?? '');
    const [identificationIdeaExtraField, setIdentificationIdeaExtraField] = useState<string>(ideaExtraFieldData?.identification ?? '');
    const [placeholderIdeaExtraField, setPlaceholderIdeaExtraField] = useState<string>(ideaExtraFieldData?.placeholder ?? '');
    const [descriptionIdeaExtraField, setDescriptionIdeaExtraField] = useState<string>(ideaExtraFieldData?.description ?? '');
    const [requireIdeaExtraField, setRequireIdeaExtraField] = useState<boolean>(ideaExtraFieldData?.required ?? false);
    const [typeIdeaExtraField, setTypeIdeaExtraField] = useState<ExtraFieldType>(ideaExtraFieldData?.type ?? ExtraFieldType.STRING);

    const ideaExtraFieldMutation = api.ideaExtraField.edit.useMutation();

    const editIdeaExtrEdit = async () => {
        await ideaExtraFieldMutation.mutateAsync({
            id: ideaExtraFieldId,
            description: descriptionIdeaExtraField ?? '',
            identification: identificationIdeaExtraField ?? '',
            placeholder: placeholderIdeaExtraField ?? '',
            title: titleIdeaExtraField ?? '',
            required: requireIdeaExtraField ?? false,
            type: typeIdeaExtraField ?? "STRING"
        })
        .then((val) => router.push(`/ideaExtraFields/${val.id}/view`).catch((err) => console.log(err)))
        .catch((err) => console.log(err))
    }

    return(
        <>
            <InputText type="search" title="Title" required onChange={(val) => setTitleIdeaExtraField(val as string)} id='ideaExtraFeld-title' placeholder="text-title" value={titleIdeaExtraField} />
            <InputText type="search" title="Identtificattion" required onChange={(val) => setIdentificationIdeaExtraField(val as string)} id='ideaExtraFeld-identification' placeholder="text-identification" value={identificationIdeaExtraField} />
            <InputText type="search" title="Placeholder" onChange={(val) => setPlaceholderIdeaExtraField(val as string)} id='ideaExtraFeld-placeholder' placeholder="text-placeholder" value={placeholderIdeaExtraField} />
            <SimpleTextInput title="Description" changeText={(val) => setDescriptionIdeaExtraField(val)} id="ideaExtraField-description" placeholder="Description" textValue={descriptionIdeaExtraField} />
            <SelectWithTitle options={typeOptions} id="ideasExtraField-type" label="Type" required onChange={(val) => setTypeIdeaExtraField(val as ExtraFieldType)} value={typeIdeaExtraField}/>
            <FormControlLabel control={<Checkbox onChange={() => setRequireIdeaExtraField((prev) => !prev)} value={requireIdeaExtraField} />} label="Required" />
            <Button label="Send" onClick={() => editIdeaExtrEdit().catch((err) => console.log(err))} />
        </>
    )
}

export default EditIdeaExtraField;