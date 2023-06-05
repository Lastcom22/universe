import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import InputText from '../ui-component/InputText';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { Checkbox, FormControlLabel } from "@mui/material";
import Button from '@/components/ui-component/Button';
import SelectWithTitle from "../ui-component/SelectWithTitle";
import { ExtraFieldType } from "@prisma/client";
import withPermission, { WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import { useTranslations } from "next-intl";

const CreateUserExtraField = ({ checkPermission } : WithPermissionProps) => {
    const router = useRouter();
    const t = useTranslations("CreateEditUserExtraFields")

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

    const isAllowed = checkPermission('create_update_user_extra_field');

    return(
        <>
            {!isAllowed && <NotAuthorized/>}
            {isAllowed && (
                <div className="h-full w-4/6 rounded-xl bg-white p-10 drop-shadow-lg">
                    <InputText type="search" title={t("title")} required onChange={(val) => setTitleUserExtraField(val as string)} id='ideaExtraFeld-title' placeholder={t("title")} value={titleUserExtraField} />
                    <InputText type="search" title={t("identification")} required onChange={(val) => setIdentificationUserExtraField(val as string)} id='ideaExtraFeld-identification' placeholder={t("identification")} value={identificationUserExtraField} />
                    <InputText type="search" title={t("placeholder")} onChange={(val) => setPlaceholderUserExtraField(val as string)} id='ideaExtraFeld-placeholder' placeholder={t("placeholder")} value={placeholderUserExtraField} />
                    <InputText type="search" title="Options" onChange={(val) => setOptionsValue(val as string)} id='ideaExtraFeld-options' placeholder="text-opttons" value={optionsValue} />
                    <SimpleTextInput title={t("description")} changeText={(val) => setDescriptionUserExtraField(val)} id="ideaExtraField-description" placeholder={t("description")} textValue={descriptionUserExtraField} />
                    <SelectWithTitle options={typeOptions} id="ideasExtraField-type" label={t("type")} required onChange={(val) => setTypeUserExtraField(val as ExtraFieldType)} value={typeUserExtraField}/>
                    <FormControlLabel control={<Checkbox onChange={() => setRequireUserExtraField((prev) => !prev)} value={requireUserExtraField} />} label={t("required")} />
                    <Button label={t("send")} onClick={() => createUserExtraField().catch((err) => console.log(err))} />
                </div>
            )}
        </>
    )
}

export default withPermission(CreateUserExtraField);