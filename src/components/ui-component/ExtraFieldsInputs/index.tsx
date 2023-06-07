import { Checkbox, FormControlLabel } from "@mui/material";
import InputText from "../InputText";
import SelectWithTitle from "../SelectWithTitle";
import SimpleTextInput from "../SimpleTextInput";
import { ExtraFieldType } from "@prisma/client";
import Button from "../Button";
import { useTranslations } from "next-intl";

const typeOptions = () => {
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

interface Props {
    title: string;
    setTitle: (val: string) => void;
    identification: string;
    setIdentification: (val: string) => void;
    placeholder: string;
    setPlaceholder: (val: string) => void;
    options: string;
    setOptions: (val: string) => void;
    description: string;
    setDescription: (val: string) => void;
    type: ExtraFieldType;
    setType: (val: string) => void;
    require: boolean;
    setRequire: () => void;
    mutation: () => void;
} 

const ExtraFieldsInput = ({
    title,
    setTitle,
    identification,
    setIdentification,
    placeholder,
    setPlaceholder,
    options,
    setOptions,
    description,
    setDescription,
    type,
    setType,
    require,
    setRequire,
    mutation,
}: Props) => {
    const t = useTranslations("CreateEditExtraFields")

    return(
        <div className="h-full w-4/6 rounded-xl bg-white p-10 drop-shadow-lg">
                    <InputText type="search" title={t("title")} required onChange={(val) => setTitle(val as string)} id='ideaExtraField-title' placeholder={t("title")} value={title} />
                    <InputText type="search" title={t("identification")} required onChange={(val) => setIdentification(val as string)} id='ideaExtraField-identification' placeholder={t("identification")} value={identification} />
                    <InputText type="search" title={t("placeholder")} onChange={(val) => setPlaceholder(val as string)} id='ideaExtraField-placeholder' placeholder={t("placeholder")} value={placeholder} />
                    <InputText type="search" title={t("options")} onChange={(val) => setOptions(val as string)} id='ideaExtraField-options' placeholder={t("options")} value={options} />
                    <SimpleTextInput title={t("description")} changeText={(val) => setDescription(val)} id="ideaExtraField-description" placeholder={t("description")} textValue={description} />
                    <SelectWithTitle options={typeOptions()} id="ideasExtraField-type" label={t("type")} required onChange={(val) => setType(val)} value={type}/>
                    <FormControlLabel control={<Checkbox onChange={setRequire} value={require} />} label={t("required")} />
                    <Button label={t("send")} onClick={mutation} />
                </div>
    )
}

export default ExtraFieldsInput;