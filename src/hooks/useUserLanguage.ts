import { env } from "@/env.mjs";
import { api } from "@/utils/api";
import { useSession } from "next-auth/react";

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const useUserLanguage = () => {
	const { data: session } = useSession();
    
    if (!session) {
      return [undefined, undefined];
    }
    const { data: details } = api.userDetails.get.useQuery({ userId: session?.user.id ?? '' });
    const { data: language } = api.language.getId.useQuery({ abbreviation: details?.language || langDefault});

	return [language, details?.language || langDefault]
}

export default useUserLanguage