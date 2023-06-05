import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import InputText from '../ui-component/InputText';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { Checkbox, FormControlLabel } from "@mui/material";
import Button from '@/components/ui-component/Button';
import SelectWithTitle from "../ui-component/SelectWithTitle";
import { ExtraFieldType } from "@prisma/client";
import NotAuthorized from "../ui-component/NotAuthorized";
import withPermission, { WithPermissionProps } from "@/hof/withPermission";
import { useTranslations } from "next-intl";

const EditIdeaExtraField = ({ checkPermission }: WithPermissionProps) => {
    const router = useRouter();
    const t = useTranslations("CreateEditIdeaExtraFields")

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
    const [optionsValue, setOptionsValue] = useState<string>(ideaExtraFieldData?.options ?? '');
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

    const isAllowed = checkPermission("create_update_idea_extra_fields");

    return(
        <>
            {!isAllowed && <NotAuthorized/>}
            {isAllowed && (
                <div className="h-full w-4/6 rounded-xl bg-white p-10 drop-shadow-lg">
                    <InputText type="search" title={t("title")} required onChange={(val) => setTitleIdeaExtraField(val as string)} id='ideaExtraFeld-title' placeholder={t("title")} value={titleIdeaExtraField} />
                    <InputText type="search" title={t("identification")} required onChange={(val) => setIdentificationIdeaExtraField(val as string)} id='ideaExtraFeld-identification' placeholder={t("identification")} value={identificationIdeaExtraField} />
                    <InputText type="search" title={t("placeholder")} onChange={(val) => setPlaceholderIdeaExtraField(val as string)} id='ideaExtraFeld-placeholder' placeholder={t("placeholder")} value={placeholderIdeaExtraField} />
                    <InputText type="search" title={t("options")} onChange={(val) => setOptionsValue(val as string)} id='ideaExtraFeld-options' placeholder={t("options")} value={optionsValue} />
                    <SimpleTextInput title={t("description")} changeText={(val) => setDescriptionIdeaExtraField(val)} id="ideaExtraField-description" placeholder={t("description")} textValue={descriptionIdeaExtraField} />
                    <SelectWithTitle options={typeOptions} id="ideasExtraField-type" label={t("type")} required onChange={(val) => setTypeIdeaExtraField(val as ExtraFieldType)} value={typeIdeaExtraField}/>
                    <FormControlLabel control={<Checkbox onChange={() => setRequireIdeaExtraField((prev) => !prev)} value={requireIdeaExtraField} />} label={t("required")} />
                    <Button label={t("send")} onClick={() => editIdeaExtrEdit().catch((err) => console.log(err))} />
                </div>
            )}
        </>
    )
}

export default withPermission(EditIdeaExtraField);