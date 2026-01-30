/**
 * Role-Based Access Control (RBAC) System
 * Dynamically enforces permissions based on the user object fetched from backend.
 */

export const hasPermission = (user, moduleName, action = 'view') => {
    if (!user) return false;

    // Super Admin Bypass
    const isSuperAdmin = user.role === 'Super Admin' || (user.roles && user.roles.includes('Super Admin'));
    if (isSuperAdmin) return true;

    // Use the permissions array provided by the backend auth/me endpoint
    const permissions = user.permissions || [];

    // Normalize action name to match our database seed (View, Create, Edit, Delete)
    let normalizedAction = action.charAt(0).toUpperCase() + action.slice(1).toLowerCase();

    // Support common synonyms
    if (normalizedAction === 'Update') normalizedAction = 'Edit';
    if (normalizedAction === 'Read') normalizedAction = 'View';

    // Check if the permission string exists in the user's explicit list
    // Format in DB: "View Flights", "Create Users", etc.
    const requiredPermission = `${normalizedAction} ${moduleName}`;

    return permissions.includes(requiredPermission);
};

export default hasPermission;
