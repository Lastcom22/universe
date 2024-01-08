import type { RoleName } from '@prisma/client';

 const userHasPermission = (menuItemID?: string, userRole?: RoleName): boolean => {
 
    if(!userRole || !menuItemID) return false;

    const allowedMenuItems: Record<RoleName, string[]> = {
        ADMIN: ['users', 'ideas', 'room', 'categories', 'status', 'comments', 'expert-area', 'cms', 'config', 'portal'],
        BACKOFFICE: ['users', 'ideas', 'room', 'categories', 'status', 'comments', 'expert-area', 'cms', 'config', 'portal'],
        CMS: ['cms', 'portal'],
        EXPERT: ['expert-area', 'categories'],
        USER: []
    };

   

    const allowedItems = allowedMenuItems[userRole] || [];

    return allowedItems.includes(menuItemID);
};

export default userHasPermission;
