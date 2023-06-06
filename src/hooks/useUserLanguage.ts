import { api } from "@/utils/api";
import { useSession } from "next-auth/react";

const useUserLanguage = () => {
	const { data: session } = useSession();
    const { data: details } = api.userDetails.get.useQuery({ userId: session?.user.id ?? '' });
    const { data: language } = api.language.getId.useQuery({ abbreviation: details?.language ?? 'en'});

	return [language, details?.language]
}

export default useUserLanguage