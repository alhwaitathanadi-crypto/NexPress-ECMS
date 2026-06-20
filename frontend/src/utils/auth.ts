import { User } from '@/types/user.types';

/**
 * Utility function to check if a user has administrative privileges.
 * Handles both string and object role formats.
 * 
 * @param user - The user object to check
 * @returns boolean - true if the user is an admin
 */
export const isAdmin = (user: User | null | undefined): boolean => {
  if (!user) return false;

  // Case 1: user.role is a string
  if (typeof user.role === 'string') {
    return user.role.toUpperCase() === 'ADMIN';
  }

  // Case 2: user.role is an object with a name property
  if (user.role && typeof user.role === 'object' && 'name' in user.role) {
    return user.role.name.toUpperCase() === 'ADMIN';
  }

  return false;
};
