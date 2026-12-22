import { isUserOnline, User } from '../../hooks/useOnlineUsers';
import { Menu, MenuButton, MenuItem } from '@headlessui/react';
import { EllipsisVerticalIcon } from '@heroicons/react/20/solid';
import {
  AnchoredMenuItems,
  getAnchoredMenuItemClass,
} from '../AnchoredMenuItems';
import { useUserContext } from '../../context/UserContext';
import useUserPermission from '../../hooks/useUserPermission';
import { useEditorContext } from '../../context/EditorContext';
import { remove, ref, getDatabase, update } from 'firebase/database';

export const permissionLabels: Record<string, string> = {
  OWNER: 'Owner',
  READ_WRITE: 'Read & Write',
  READ: 'View Only',
  PRIVATE: 'No Access',
};

export const UserListItem = ({ user }: { user: User }) => {
  const { userData } = useUserContext();
  const permission = useUserPermission();
  const { fileData } = useEditorContext();
  const defaultPermission = fileData.settings.defaultPermission;

  if (!permission || !defaultPermission) return null;

  type PermissionUpdate = 'OWNER' | 'READ_WRITE' | 'READ' | 'DEFAULT';
  const handleUpdateUserPermission = (
    user: User,
    permission: PermissionUpdate
  ): void => {
    if (permission === 'DEFAULT') {
      remove(
        ref(getDatabase(), `files/${fileData.id}/users/${user.id}/permission`)
      );
    } else {
      update(ref(getDatabase(), `files/${fileData.id}/users/${user.id}`), {
        permission,
      });
    }
  };

  return (
    <li key={user.id} className="py-2 flex">
      <span className="relative h-5 w-5">
        <span
          className="inline-block h-5 w-5 rounded"
          style={{ backgroundColor: user.color }}
        />
        <span className="absolute bottom-0 right-0 transform translate-y-1/3 translate-x-1/3 block rounded-full">
          <span
            className={`block h-3 w-3 rounded-full ${
              isUserOnline(user) ? 'bg-green-400' : 'bg-gray-400'
            }`}
          />
        </span>
      </span>
      <div className="ml-3 flex-1">
        <p
          className={`text-sm font-medium ${
            isUserOnline(user) ? 'text-gray-300' : 'text-gray-400'
          }`}
        >
          {user.name}
          {user.id === userData.id ? ' (Me)' : ''}
        </p>
        <p
          className={`text-sm ${
            isUserOnline(user) ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          {user.permission
            ? permissionLabels[user.permission]
            : `Default (${permissionLabels[defaultPermission]})`}
        </p>
      </div>

      {user.id !== userData.id && permission === 'OWNER' && (
        <Menu>
          <div>
            <MenuButton className="ui-focus rounded-full p-1 text-content-muted hover:bg-surface-hover hover:text-content">
              <span className="sr-only">Open options</span>
              <EllipsisVerticalIcon className="h-5 w-5" aria-hidden="true" />
            </MenuButton>
          </div>

          <AnchoredMenuItems
            anchor="bottom end"
            className="w-48 origin-top-right"
          >
            {(
              [
                ['OWNER', 'Owner'],
                ['READ_WRITE', 'Read & Write'],
                ['READ', 'View Only'],
                ['DEFAULT', `Default (${permissionLabels[defaultPermission]})`],
                ['PRIVATE', 'Blocked'],
              ] as [PermissionUpdate, string][]
            ).map(option => (
              <MenuItem key={option[0]}>
                {({ active }) => (
                  <button
                    className={getAnchoredMenuItemClass(active)}
                    onClick={() => handleUpdateUserPermission(user, option[0])}
                  >
                    {option[1]}
                  </button>
                )}
              </MenuItem>
            ))}
          </AnchoredMenuItems>
        </Menu>
      )}
    </li>
  );
};
