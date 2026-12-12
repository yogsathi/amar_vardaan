export type UserRole = 'super_admin' | 'admin' | 'editor' | 'author' | 'reporter';

export type Permission =
  | 'dashboard:view'
  | 'articles:read'
  | 'articles:create'
  | 'articles:edit_own'
  | 'articles:edit_any'
  | 'articles:publish'
  | 'articles:delete'
  | 'categories:manage'
  | 'media:manage'
  | 'users:manage'
  | 'settings:manage'
  | 'ads:manage'
  | 'seo:manage'
  | 'subscribers:manage'
  | 'comments:moderate'
  | 'logs:view';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    'dashboard:view',
    'articles:read',
    'articles:create',
    'articles:edit_own',
    'articles:edit_any',
    'articles:publish',
    'articles:delete',
    'categories:manage',
    'media:manage',
    'users:manage',
    'settings:manage',
    'ads:manage',
    'seo:manage',
    'subscribers:manage',
    'comments:moderate',
    'logs:view',
  ],
  admin: [
    'dashboard:view',
    'articles:read',
    'articles:create',
    'articles:edit_own',
    'articles:edit_any',
    'articles:publish',
    'articles:delete',
    'categories:manage',
    'media:manage',
    'users:manage',
    'settings:manage',
    'ads:manage',
    'seo:manage',
    'subscribers:manage',
    'comments:moderate',
    'logs:view',
  ],
  editor: [
    'dashboard:view',
    'articles:read',
    'articles:create',
    'articles:edit_own',
    'articles:edit_any',
    'articles:publish',
    'articles:delete',
    'categories:manage',
    'media:manage',
    'seo:manage',
    'comments:moderate',
  ],
  author: [
    'dashboard:view',
    'articles:read',
    'articles:create',
    'articles:edit_own',
    'media:manage',
  ],
  reporter: [
    'dashboard:view',
    'articles:read',
    'articles:create',
    'articles:edit_own',
    'media:manage',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    editor: 'Editor',
    author: 'Author',
    reporter: 'Reporter',
  };
  return labels[role] || role;
}
