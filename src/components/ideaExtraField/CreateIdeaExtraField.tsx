import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import InputText from '../ui-component/InputText';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { Checkbox, FormControlLabel } from "@mui/material";
import Button from '@/components/ui-component/Button';
import SelectWithTitle from "../ui-component/SelectWithTitle";
import { ExtraFieldType } from "@prisma/client";

const CreateIdeaExtraField = () => {
    const router = useRouter();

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

    const [titleIdeaExtraField, setTitleIdeaExtraField] = useState<string>();
    const [identificationIdeaExtraField, setIdentificationIdeaExtraField] = useState<string>();
    const [placeholderIdeaExtraField, setPlaceholderIdeaExtraField] = useState<string>();
    const [descriptionIdeaExtraField, setDescriptionIdeaExtraField] = useState<string>();
    const [optionsValue, setOptionsValue] = useState<string>();
    const [requireIdeaExtraField, setRequireIdeaExtraField] = useState<boolean>();
    const [typeIdeaExtraField, setTypeIdeaExtraField] = useState<ExtraFieldType>();

    const ideaExtraFieldMutation = api.ideaExtraField.create.useMutation();

    const createIdeaExtraField = async () => {
        await ideaExtraFieldMutation.mutateAsync({
            description: descriptionIdeaExtraField ?? '',
            identification: identificationIdeaExtraField ?? '',
            placeholder: placeholderIdeaExtraField ?? '',
            title: titleIdeaExtraField ?? '',
            required: requireIdeaExtraField ?? false,
            options: optionsValue,
            type: typeIdeaExtraField ?? 'STRING'
        })
        .then((val) => router.push(`/ideaExtraFields/${val.id}/view`))
        .catch((err) => console.log(err))
    }

    return(
        <>
            <InputText type="search" title="Title" required onChange={(val) => setTitleIdeaExtraField(val as string)} id='ideaExtraFeld-title' placeholder="text-title" value={titleIdeaExtraField} />
            <InputText type="search" title="Identtificattion" required onChange={(val) => setIdentificationIdeaExtraField(val as string)} id='ideaExtraFeld-identification' placeholder="text-identification" value={identificationIdeaExtraField} />
            <InputText type="search" title="Placeholder" onChange={(val) => setPlaceholderIdeaExtraField(val as string)} id='ideaExtraFeld-placeholder' placeholder="text-placeholder" value={placeholderIdeaExtraField} />
            <InputText type="search" title="Options" onChange={(val) => setOptionsValue(val as string)} id='ideaExtraFeld-options' placeholder="text-opttons" value={optionsValue} />
            <SimpleTextInput title="Description" changeText={(val) => setDescriptionIdeaExtraField(val)} id="ideaExtraField-description" placeholder="Description" textValue={descriptionIdeaExtraField} />
            <SelectWithTitle options={typeOptions} id="ideasExtraField-type" label="Type" required onChange={(val) => setTypeIdeaExtraField(val as ExtraFieldType)} value={typeIdeaExtraField}/>
            <FormControlLabel control={<Checkbox onChange={() => setRequireIdeaExtraField((prev) => !prev)} value={requireIdeaExtraField} />} label="Required" />
            <Button label="Send" onClick={() => createIdeaExtraField().catch((err) => console.log(err))} />
        </>
    )
}

export default CreateIdeaExtraField;