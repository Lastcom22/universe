import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React from 'react';

interface Props {
    id?: string;
    name?: string;
}

const BreadcrumbsIdea = ({id, name}: Props) => {

    const router = useRouter();

    function generateBreadcrumbs() {
        const asPathWithoutQuery = router.asPath.split("?")[0];
        
        const asPathNestedRoutes = asPathWithoutQuery?.split("/").filter(v => v.length > 0)  ?? []; 

        if (id && name){
            const crumblist = asPathNestedRoutes?.map((subpath, idx) => {
                const href = "/" + asPathNestedRoutes.slice(0, idx + 1).join("/");
                const text = subpath === id ? name : subpath;
                return { href, text }; 
              })
              // Add first link "Home" 
              return [{ href: "/", text: "Home" }, ...crumblist];
        }else {
            const crumblist = asPathNestedRoutes?.map((subpath, idx) => {
                const href = "/" + asPathNestedRoutes.slice(0, idx + 1).join("/");
                const text = subpath;
                return { href, text }; 
              })
              // Add first link "Home" 
              return [{ href: "/", text: "Home" }, ...crumblist];
        }
        
      }
    
      // generate the breadcrumbs list
      const breadcrumbs = generateBreadcrumbs();

    return (
        <div className='mt-5 mb-5'>
            <Breadcrumbs separator="›" aria-label="breadcrumb" >
                {breadcrumbs.map((crumb, idx) => (
                    <Crumb {...crumb} key={idx} text={crumb.text} href={crumb.href} last={idx === breadcrumbs.length - 1} />
                ))}
            </Breadcrumbs>
        </div>
    );
};


interface ValuesCrumb {
	text: string,
	href: string,
    last: boolean
}


// Each individual "crumb" in the breadcrumbs list
function Crumb({ text, href, last=false } : ValuesCrumb) {

    const t = useTranslations('Breadcrumbs');
// The last crumb is rendered as normal text since we are already on the page

const translatePaths = ["Home", "view", "contests", "admin", "rooms", "notifications"].map(path => path.toLowerCase());
const translatedText = translatePaths.includes(text.toLowerCase()) ? t(text.toLowerCase()) : text;

    if (last) {
        return <Typography className='uppercase font-light text-xs'>{translatedText}</Typography>
    }

    // All other crumbs will be rendered as links that can be visited 
    return (
        <Link className='uppercase no-underline font-light text-xs text-gray-500 hover:text-secondary' href={href}>
        {translatedText}
        </Link>
    );
}

export default BreadcrumbsIdea;