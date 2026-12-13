import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormat } from '@/hooks/useFormat';
import type { ClimateAction } from '../../types/climateAction.types';

type ActionsTableProps = {
  actions: ClimateAction[];
  /** Adds a last column, such as the admin's buttons. */
  renderControls?: (action: ClimateAction) => ReactNode;
};

export function ActionsTable({ actions, renderControls }: ActionsTableProps) {
  const { t } = useTranslation();
  const { tonsPerYear } = useFormat();

  if (actions.length === 0) {
    return <p className="text-ink-muted">{t('action.empty')}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-300 text-ink-muted">
          <tr>
            <th className="py-2 pr-4 font-medium">{t('action.title')}</th>
            <th className="py-2 pr-4 font-medium">{t('action.sector')}</th>
            <th className="py-2 pr-4 font-medium">{t('action.status')}</th>
            <th className="py-2 pr-4 font-medium">{t('action.startYear')}</th>
            <th className="py-2 text-right font-medium">
              {t('action.annualReduction')}
            </th>
            {renderControls && (
              <th>
                <span className="sr-only">{t('action.controls')}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {actions.map((action) => (
            <tr key={action.id}>
              <td className="py-3 pr-4 font-medium">{action.title}</td>
              <td className="py-3 pr-4">{t(`sector.${action.sector}`)}</td>
              <td className="py-3 pr-4">{t(`status.${action.status}`)}</td>
              <td className="py-3 pr-4 tabular-nums">{action.startYear}</td>
              <td className="py-3 text-right whitespace-nowrap tabular-nums">
                {tonsPerYear(action.annualReduction)}
              </td>
              {renderControls && (
                <td className="py-3 pl-4 text-right whitespace-nowrap">
                  {renderControls(action)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
