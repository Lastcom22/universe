import { type userOnLyNames } from "@/components/ui-component/UserCard/CardUserRoom";
import {type EdgeConfig } from "@/types/edge_config";
import type { User, UserDetails } from "@prisma/client";


const NameUser = (user?: (User & { details?: UserDetails | null } | null) | userOnLyNames, settings?: EdgeConfig | undefined, requiredName?: boolean) => {
   const showComplete = settings ? settings.login.show_complete_name_instead_of_login === 'true' : true;
   const userAnonymize = (settings?.profile.anonymize_users === 'true' && !requiredName);

    const firstName = user?.details?.firstName ?? '';
    const firstLastName = user?.details?.firstLastName ?? '';

    const nameInCreatedBy = (showComplete && (firstName || firstLastName))
        ? `${firstName} ${firstLastName}`
        : user?.name || '';

    return userAnonymize ? user?.id ?? '' : nameInCreatedBy;
}

export default NameUser;