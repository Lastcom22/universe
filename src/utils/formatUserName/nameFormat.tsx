import {type EdgeConfig } from "@/types/edge_config";
import type { User, UserDetails } from "@prisma/client";


const NameUser = (user?: User & { details?: UserDetails | null } | null, settings?: EdgeConfig | undefined) => {
   const showComplete = settings?.login.show_complete_name_instead_of_login === 'true';
    const firstName = user?.details?.firstName ?? '';
    const firstLastName = user?.details?.firstLastName ?? '';

    const nameInCreatedBy = (showComplete && (firstName || firstLastName))
        ? `${firstName} ${firstLastName}`
        : user?.name || '';

    return nameInCreatedBy;
}

export default NameUser;