/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { api } from "@/utils/api";
import { useRouter } from "next/router";
import { FormControl, MenuItem, Select } from '@mui/material';
import { useEffect, useState } from "react";
import Loader from "../Loader";
import { env } from "@/env.mjs";

const SelectedLanguageFooter = ()=>{
    const router = useRouter();
    const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

    const { data: languages, isLoading: loadingLanguages } = api.language.getAll.useQuery();


    const { data: user, isLoading: loadingUser } = api.users.me.useQuery();

    const [selectedLanguage, setSelectedLanguage] = useState<string>(user?.details?.language ?? langDefault);

    useEffect(() => {
      if (!loadingUser && user) {
        setSelectedLanguage(user.details?.language ?? langDefault);
      }
    }, [loadingUser, user, langDefault]);
  
    const updateUser = api.users.update.useMutation();
  
    const doSave = (lang: string) => {
      setSelectedLanguage(lang);
      updateUser.mutate({
        id: user!.id,
        details: {
          language: lang
        }
      });
    };
  
    useEffect(() => {
      if (updateUser.isSuccess) {
        router.reload();
      }
    }, [updateUser.isSuccess, router]);

    
    return (
        <>
          <div className="flex w-1/6 max-sm:w-full sm:-mr-28">
              <FormControl fullWidth>
                {loadingLanguages && <Loader />}
                <Select value={selectedLanguage} className={'h-10 bg-white'} title="lang" onChange={(ev) => doSave(ev.target.value)}>
                  {!loadingLanguages &&
                    languages &&
                    languages.map((l) => {
                      return (
                        <MenuItem key={l.id} value={l.abbreviation}>
                          {l.name}
                        </MenuItem>
                      );
                    })}
                </Select>
              </FormControl>
            </div>
        </>
    )
}

export default SelectedLanguageFooter;