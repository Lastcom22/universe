import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import InputText from '../ui-component/InputText';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { Checkbox, FormControlLabel } from "@mui/material";
import Button from '@/components/ui-component/Button';
import SelectWithTitle from "../ui-component/SelectWithTitle";
import { ExtraFieldType } from "@prisma/client";

const CreateUserExtraField = () => {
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

    const [titleUserExtraField, setTitleUserExtraField] = useState<string>();
    const [identificationUserExtraField, setIdentificationUserExtraField] = useState<string>();
    const [placeholderUserExtraField, setPlaceholderUserExtraField] = useState<string>();
    const [descriptionUserExtraField, setDescriptionUserExtraField] = useState<string>();
    const [optionsValue, setOptionsValue] = useState<string>();
    const [requireUserExtraField, setRequireUserExtraField] = useState<boolean>();
    const [typeUserExtraField, setTypeUserExtraField] = useState<ExtraFieldType>();

    const userExtraFieldMutation = api.userExtraField.create.useMutation();

    const createUserExtraField = async () => {
        await userExtraFieldMutation.mutateAsync({
            description: descriptionUserExtraField ?? '',
            identification: identificationUserExtraField ?? '',
            placeholder: placeholderUserExtraField ?? '',
            title: titleUserExtraField ?? '',
            required: requireUserExtraField ?? false,
            options: optionsValue,
            type: typeUserExtraField ?? 'STRING'
        })
        .then((val) => router.push(`/userExtraFields/${val.id}/view`))
        .catch((err) => console.log(err))
    }

    return(
        <>
            <InputText type="search" title="Title" required onChange={(val) => setTitleUserExtraField(val as string)} id='ideaExtraFeld-title' placeholder="text-title" value={titleUserExtraField} />
            <InputText type="search" title="Identtificattion" required onChange={(val) => setIdentificationUserExtraField(val as string)} id='ideaExtraFeld-identification' placeholder="text-identification" value={identificationUserExtraField} />
            <InputText type="search" title="Placeholder" onChange={(val) => setPlaceholderUserExtraField(val as string)} id='ideaExtraFeld-placeholder' placeholder="text-placeholder" value={placeholderUserExtraField} />
            <InputText type="search" title="Options" onChange={(val) => setOptionsValue(val as string)} id='ideaExtraFeld-options' placeholder="text-opttons" value={optionsValue} />
            <SimpleTextInput title="Description" changeText={(val) => setDescriptionUserExtraField(val)} id="ideaExtraField-description" placeholder="Description" textValue={descriptionUserExtraField} />
            <SelectWithTitle options={typeOptions} id="ideasExtraField-type" label="Type" required onChange={(val) => setTypeUserExtraField(val as ExtraFieldType)} value={typeUserExtraField}/>
            <FormControlLabel control={<Checkbox onChange={() => setRequireUserExtraField((prev) => !prev)} value={requireUserExtraField} />} label="Required" />
            <Button label="Send" onClick={() => createUserExtraField().catch((err) => console.log(err))} />
        </>
    )
}

export default CreateUserExtraField;