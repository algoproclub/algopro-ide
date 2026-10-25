import React, { Fragment, useState } from 'react';
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Transition,
} from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useEditorContext } from '../../context/EditorContext';
import { useUserContext } from '../../context/UserContext';
import { StatusData } from '../../types/problem';
import { registerSubmission } from '../../scripts/updateStatus';
import { useAtomValue } from 'jotai';
import { mainEditorValueAtom } from '../../atoms/workspace';
import { CopyButton } from '../CopyButton';

const TextInput = ({
  autoFocus,
  text,
  id,
  label,
  onChange,
}: {
  autoFocus: boolean;
  text: string;
  id: string;
  label: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}) => {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[0.92rem] font-medium theme-text-muted"
      >
        {label}
      </label>
      <div>
        <input
          data-autofocus={autoFocus || undefined}
          type="text"
          name={id}
          id={id}
          className="text-input"
          value={text}
          onChange={onChange}
        />
      </div>
    </div>
  );
};

const CopyCodeButton = () => {
  const getMainEditorValue = useAtomValue(mainEditorValueAtom);

  const handleCopyCode = () => {
    return navigator.clipboard.writeText(
      getMainEditorValue ? getMainEditorValue() : ''
    );
  };

  return (
    <CopyButton
      handleCopy={handleCopyCode}
      copiedLabel="Code copied"
      btnLabel="Copy code"
    />
  );
};

const LoadResultsModal = ({
  isOpen,
  onClose,
  setStatusData,
}: {
  isOpen: boolean;
  onClose: () => void;
  setStatusData: React.Dispatch<React.SetStateAction<StatusData | null>>;
}) => {
  const [submissionID, setSubmissionID] = useState<string>('');
  const { fileData } = useEditorContext();
  const { userData } = useUserContext();
  const platform = fileData?.problem?.platform;
  const savedUsername = platform
    ? (userData.usernames[platform] ?? null)
    : null;
  const [edit, setEdit] = useState<{
    platform: typeof platform;
    saved: string | null;
    value: string;
  } | null>(null);
  const username =
    edit && edit.platform === platform && edit.saved === savedUsername
      ? edit.value
      : savedUsername;
  const needUsername = ['codeforces', 'spoj'].includes(
    fileData?.problem?.platform ?? ''
  );

  const confirmedClose = () => {
    if (
      confirm(
        'If you exit, the results will not be loaded. Do you want to proceed?'
      )
    ) {
      onClose();
    }
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        static
        className="fixed z-10 inset-0 overflow-y-auto"
        open={isOpen}
        onClose={confirmedClose}
      >
        <div className="flex items-end justify-center min-h-full pt-4 pb-20 text-center sm:block sm:p-0">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <DialogBackdrop className="fixed inset-0 bg-black bg-opacity-75 transition-opacity" />
          </Transition.Child>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            enterTo="opacity-100 translate-y-0 sm:scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
          >
            <DialogPanel className="inline-block theme-surface-raised border theme-border md:rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-2xl w-full">
              <div className="px-4 sm:px-6 pt-4 pb-2">
                <Dialog.Title
                  as="h3"
                  className="text-lg leading-6 font-medium text-center"
                >
                  Load results
                </Dialog.Title>
              </div>
              <div className="p-4 sm:p-6 space-y-6">
                {needUsername && (
                  <TextInput
                    autoFocus
                    label="Username"
                    text={username ?? ''}
                    id="username"
                    onChange={e =>
                      setEdit({
                        platform,
                        saved: savedUsername,
                        value: e.target.value.trim(),
                      })
                    }
                  />
                )}
                <TextInput
                  autoFocus={!needUsername}
                  label="Submission ID"
                  text={submissionID}
                  id="submissionID"
                  onChange={e => setSubmissionID(e.target.value.trim())}
                />
                <div className="flex items-center space-x-2.5">
                  <button
                    type="button"
                    className="inline-flex items-center px-4 py-2 border shadow-sm text-[0.92rem] font-medium rounded-md theme-button-secondary focus:outline-none focus:ring-2 focus:ring-[color:var(--accent)]"
                    onClick={confirmedClose}
                  >
                    Cancel
                  </button>
                  <CopyCodeButton />
                  <button
                    type="button"
                    className="inline-flex justify-center py-2 px-4 border rounded-md shadow-sm text-sm font-medium theme-button-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--surface-bg-raised)] focus:ring-[color:var(--accent)]"
                    onClick={() => {
                      registerSubmission(
                        fileData.id,
                        submissionID,
                        username,
                        setStatusData
                      );
                      onClose();
                    }}
                  >
                    Load
                  </button>
                </div>
              </div>
              <div className="absolute top-0 right-0 pt-4 pr-4">
                <button
                  type="button"
                  className="rounded-md theme-text-muted hover:text-[color:var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--accent)]"
                  onClick={onClose}
                >
                  <span className="sr-only">Close</span>
                  <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
            </DialogPanel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default LoadResultsModal;
