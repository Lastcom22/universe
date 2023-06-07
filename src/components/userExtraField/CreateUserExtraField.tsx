import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { useState } from "react";
import type { ExtraFieldType } from "@prisma/client";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import { useTranslations } from "next-intl";
import withSnackbar, { type WithSnackbarProps } from "@/hoc/withSnackbar";
import ExtraFieldsInput from "../ui-component/ExtrraFieldsInputs";

const CreateUserExtraField = ({ checkPermission, toggleToast }: WithPermissionProps & WithSnackbarProps) => {
    const router = useRouter();
    const t = useTranslations("CreateEditUserExtraFields")

    const [titleUserExtraField, setTitleUserExtraField] = useState<string>();
    const [identificationUserExtraField, setIdentificationUserExtraField] = useState<string>();
    const [placeholderUserExtraField, setPlaceholderUserExtraField] = useState<string>();
    const [descriptionUserExtraField, setDescriptionUserExtraField] = useState<string>();
    const [optionsValue, setOptionsValue] = useState<string>();
    const [requireUserExtraField, setRequireUserExtraField] = useState<boolean>();
    const [typeUserExtraField, setTypeUserExtraField] = useState<ExtraFieldType>();

    const userExtraFieldMutation = api.userExtraField.create.useMutation();

    const createUserExtraField = () => {
        userExtraFieldMutation.mutateAsync({
            description: descriptionUserExtraField ?? '',
            identification: identificationUserExtraField ?? '',
            placeholder: placeholderUserExtraField ?? '',
            title: titleUserExtraField ?? '',
            required: requireUserExtraField ?? false,
            options: optionsValue,
            type: typeUserExtraField ?? 'STRING'
        })
            .then((val) => router.push(`/userExtraFields/${val.id}/view`))
            .catch((err) => toggleToast(err as string))
    }

    const isAllowed = checkPermission('create_update_user_extra_field');

    if (!isAllowed) return <NotAuthorized />

    return (
        <ExtraFieldsInput title={titleUserExtraField as string} setTitle={(val) => setTitleUserExtraField(val as string)}
            identification={identificationUserExtraField as string} setIdentification={(val) => setIdentificationUserExtraField(val as string)} 
            placeholder={placeholderUserExtraField as string} setPlaceholder={(val) => setPlaceholderUserExtraField(val as string)}
            options={optionsValue as string} setOptions={(val) => setOptionsValue(val as string)}
            description={descriptionUserExtraField as string} setDescription={(val) => setDescriptionUserExtraField(val)}
            type={typeUserExtraField as ExtraFieldType} setType={(val) => setTypeUserExtraField(val as ExtraFieldType)}
            require={requireUserExtraField as boolean} setRequire={() => setRequireUserExtraField((prev) => !prev)}
            mutation={() => createUserExtraField()} />
    )
}

export default withSnackbar(withPermission(CreateUserExtraField));