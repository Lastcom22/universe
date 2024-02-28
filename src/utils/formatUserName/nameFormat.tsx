import type { User, UserDetails } from "@prisma/client";


const NameUser = (user: User & { details?: UserDetails | null }, showComplete: boolean) => {
    const firstName = user.details?.firstName ?? '';
    const firstLastName = user.details?.firstLastName ?? '';

    const nameInCreatedBy = (showComplete && (firstName || firstLastName))
        ? `${firstName} ${firstLastName}`
        : user?.name || '';

    return nameInCreatedBy;
}

export default NameUser;