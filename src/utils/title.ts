import { type EdgeConfig } from "@/types/edge_config";
import { useTranslations } from "next-intl"
import { useRouter } from "next/router";

export const PlatformTitle = (settings: EdgeConfig) => {
    const title = settings.home.title;
    const subTitle = settings.home.subTitle;

    const router = useRouter();
    const t = useTranslations('PlatformTitle');
    const urlWithTitle = ['/ideas', '/contests', '/users', '/rooms'];

    const UrlHasTitle = urlWithTitle.includes(router.asPath);

    return UrlHasTitle ? `${subTitle} | ${t(router.asPath)}` : `${title} | ${subTitle}` 
    
}

export const AdminTitle = (settings: EdgeConfig, name?: string) => {
    const subTitle = settings.home.subTitle;
    const t = useTranslations('PlatformTitle.admin');

    return name ? `${t(name)} | ${subTitle}` : t('areaAdmin') 
    
}


