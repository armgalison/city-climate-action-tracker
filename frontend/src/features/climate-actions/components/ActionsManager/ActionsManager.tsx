import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { QueryView } from '@/components/shared/QueryView';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  useClimateActions,
  useDeleteClimateAction,
} from '../../hooks/useClimateActions';
import type { ClimateAction } from '../../types/climateAction.types';
import { ActionForm } from '../ActionForm/ActionForm';
import { ActionsTable } from '../ActionsTable/ActionsTable';

type Editing = { kind: 'edit' | 'delete'; action: ClimateAction };

/** The admin's table of actions, with edit and delete. */
export function ActionsManager({ citySlug }: { citySlug: string }) {
  const { t } = useTranslation();
  const actions = useClimateActions(citySlug);
  const [editing, setEditing] = useState<Editing>();
  const close = () => setEditing(undefined);

  return (
    <>
      <QueryView query={actions}>
        {(data) => (
          <ActionsTable
            actions={data}
            renderControls={(action) => (
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  aria-label={t('action.editNamed', { title: action.title })}
                  onClick={() => setEditing({ kind: 'edit', action })}
                  className="cursor-pointer text-brand underline"
                >
                  {t('common.edit')}
                </button>
                <button
                  type="button"
                  aria-label={t('action.deleteNamed', { title: action.title })}
                  onClick={() => setEditing({ kind: 'delete', action })}
                  className="cursor-pointer text-red-700 underline"
                >
                  {t('common.delete')}
                </button>
              </div>
            )}
          />
        )}
      </QueryView>
      {editing?.kind === 'edit' && (
        <Modal title={t('action.edit')} onClose={close}>
          <ActionForm
            citySlug={citySlug}
            action={editing.action}
            onSaved={close}
            onCancel={close}
          />
        </Modal>
      )}
      {editing?.kind === 'delete' && (
        <DeleteDialog
          citySlug={citySlug}
          action={editing.action}
          onClose={close}
        />
      )}
    </>
  );
}

type DeleteDialogProps = {
  citySlug: string;
  action: ClimateAction;
  onClose: () => void;
};

function DeleteDialog({ citySlug, action, onClose }: DeleteDialogProps) {
  const { t } = useTranslation();
  const remove = useDeleteClimateAction(citySlug);

  return (
    <Modal title={t('action.delete')} onClose={onClose}>
      <div className="space-y-4">
        <p>{t('action.deleteConfirm', { title: action.title })}</p>
        <ErrorAlert error={remove.error} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={() => remove.mutate(action.id, { onSuccess: onClose })}
          >
            {t('common.delete')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
