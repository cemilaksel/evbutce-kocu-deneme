import React, { useRef } from 'react';
import {
  Download,
  Upload,
  Database,
  Trash2,
  FlaskConical,
  UserPlus,
  X,
  CheckCircle2,
  XCircle,
  Info,
  Keyboard,
  Copy,
  Check,
  RefreshCw,
  LogOut,
  Users,
} from 'lucide-react';
import { t } from '../../i18n/t';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Modal } from '../../shared/ui/Modal';
import { useSettingsController } from './useSettingsController';

export const SettingsView: React.FC = () => {
  const ctrl = useSettingsController();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const passedCount = ctrl.testResults
    ? ctrl.testResults.filter((r) => r.passed).length
    : 0;
  const totalCount = ctrl.testResults ? ctrl.testResults.length : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t('settings.title')}</h1>

      {/* Account & Family (Top card) */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-800 shrink-0" />
            <h2 className="text-lg font-bold text-slate-900">
              {t('account.title')}
            </h2>
          </div>
          {ctrl.repositoryMode === 'cloud' ? (
            <Button
              variant="secondary"
              onClick={() => void ctrl.handleSignOut()}
            >
              <LogOut className="w-4 h-4" />
              {t('auth.signOut')}
            </Button>
          ) : null}
        </div>

        {ctrl.repositoryMode === 'cloud' ? (
          <div className="space-y-4">
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <dt className="text-sm font-medium text-slate-700">
                  {t('account.email')}
                </dt>
                <dd className="text-base font-bold text-slate-900 mt-0.5 break-all">
                  {ctrl.accountEmail ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-700">
                  {t('account.household')}
                </dt>
                <dd className="text-base font-bold text-slate-900 mt-0.5">
                  {ctrl.accountHouseholdName}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-700">
                  {t('account.role')}
                </dt>
                <dd className="text-base font-bold text-slate-900 mt-0.5">
                  {ctrl.accountRole === 'owner'
                    ? t('account.roleOwner')
                    : t('account.roleMember')}
                </dd>
              </div>
            </dl>

            {ctrl.inviteCode ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {t('account.inviteCode')}
                    </p>
                    <p className="text-2xl font-bold tracking-[0.2em] uppercase tabular-nums text-slate-900 mt-0.5">
                      {ctrl.inviteCode}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => void ctrl.handleCopyInvite()}
                    >
                      {ctrl.copiedInvite ? (
                        <Check className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      {ctrl.copiedInvite ? t('account.copied') : t('account.copy')}
                    </Button>
                    {ctrl.accountRole === 'owner' ? (
                      <Button
                        variant="secondary"
                        onClick={() => ctrl.setRegenerateModalOpen(true)}
                      >
                        <RefreshCw className="w-4 h-4" />
                        {t('account.regenerate')}
                      </Button>
                    ) : null}
                  </div>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {t('account.inviteHelp')}
                </p>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="text-base text-slate-800 leading-relaxed">
            {t('account.localMode')}
          </p>
        )}
      </Card>

      {/* App Build Info */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            {t('buildInfo.cardTitle')}
          </h2>
          {ctrl.buildInfo.isLocal ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-sm font-semibold text-amber-900">
              <Info className="w-4 h-4 shrink-0 text-amber-700" />
              <span>{t('buildInfo.localBadge')}</span>
            </span>
          ) : null}
        </div>
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <dt className="text-sm font-medium text-slate-600">
              {t('buildInfo.version')}
            </dt>
            <dd className="text-base font-bold font-mono-nums text-slate-900 mt-0.5">
              {ctrl.buildInfo.version}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-600">
              {t('buildInfo.buildTime')}
            </dt>
            <dd className="text-base font-bold font-mono-nums text-slate-900 mt-0.5">
              {ctrl.buildInfo.formattedTime}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-600">
              {t('buildInfo.commit')}
            </dt>
            <dd className="text-base font-bold font-mono-nums text-slate-900 mt-0.5">
              {ctrl.buildInfo.commitSha}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-600">
              {t('buildInfo.branch')}
            </dt>
            <dd className="text-base font-bold font-mono-nums text-slate-900 mt-0.5 truncate">
              {ctrl.buildInfo.branch}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Household Settings */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          {t('settings.householdSection')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-household"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('settings.householdNameLabel')}
            </label>
            <input
              id="settings-household"
              type="text"
              value={ctrl.householdName}
              onChange={(e) => ctrl.setHouseholdName(e.target.value)}
              className="w-full min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>
          <div>
            <label
              htmlFor="settings-goal"
              className="block text-sm font-semibold text-slate-800 mb-1"
            >
              {t('settings.savingsGoalLabel')}
            </label>
            <input
              id="settings-goal"
              type="number"
              min="0"
              step="100"
              value={ctrl.savingsGoalInput}
              onChange={(e) => ctrl.setSavingsGoalInput(e.target.value)}
              className="w-full min-h-[44px] px-3 text-base font-mono-nums text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>
        </div>
        <div>
          <Button variant="primary" onClick={ctrl.handleSaveHousehold}>
            {t('settings.saveHousehold')}
          </Button>
        </div>
      </Card>

      {/* Members */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          {t('settings.membersSection')}
        </h2>
        <div className="flex flex-wrap gap-2">
          {ctrl.members.map((m) => (
            <div
              key={m.id}
              className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1 bg-slate-100 border border-slate-200 rounded-xl text-base font-semibold text-slate-900"
            >
              <span>{m.name}</span>
              {ctrl.members.length > 1 ? (
                <button
                  type="button"
                  aria-label={`${ctrl.householdName} ${m.name} ${t('settings.removeMember')}`}
                  onClick={() => ctrl.handleRemoveMember(m.id)}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-200 hover:text-red-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2 max-w-md">
          <input
            type="text"
            value={ctrl.newMemberName}
            onChange={(e) => ctrl.setNewMemberName(e.target.value)}
            placeholder={t('settings.memberNamePlaceholder')}
            className="flex-1 min-h-[44px] px-3 text-base text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
          <Button variant="secondary" onClick={ctrl.handleAddMember}>
            <UserPlus className="w-4 h-4" />
            {t('settings.addMember')}
          </Button>
        </div>
      </Card>

      {/* Backup & Seed Data */}
      <Card padding="lg" className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          {t('settings.backupSection')}
        </h2>

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={ctrl.handleExportJson}>
            <Download className="w-4 h-4" />
            {t('settings.exportJson')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4" />
            {t('settings.importJson')}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              void ctrl.handleImportFile(file);
              e.target.value = '';
            }}
          />
        </div>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <p className="text-base text-slate-700">
            {t('settings.loadSeedDescription')}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={ctrl.handleRequestLoadSeed}>
              <Database className="w-4 h-4" />
              {t('settings.loadSeed')}
            </Button>
            <Button
              variant="danger"
              onClick={() => ctrl.setClearModalOpen(true)}
            >
              <Trash2 className="w-4 h-4" />
              {t('settings.clearAll')}
            </Button>
          </div>
        </div>
      </Card>

      {/* Engine Self-Test */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('settings.selfTestSection')}
            </h2>
            <p className="text-sm text-slate-600">
              {t('settings.selfTestDescription')}
            </p>
          </div>
          <Button variant="secondary" onClick={ctrl.handleRunSelfTests}>
            <FlaskConical className="w-4 h-4" />
            {t('settings.runSelfTest')}
          </Button>
        </div>

        {ctrl.testResults ? (
          <div className="space-y-3 pt-2">
            <p
              className={`text-base font-bold ${
                passedCount === totalCount ? 'text-emerald-800' : 'text-red-700'
              }`}
            >
              {passedCount === totalCount
                ? t('settings.selfTestPassed', {
                    passed: passedCount,
                    total: totalCount,
                  })
                : t('settings.selfTestFailed', {
                    failed: totalCount - passedCount,
                    passed: passedCount,
                    total: totalCount,
                  })}
            </p>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {ctrl.testResults.map((row) => (
                <div
                  key={row.id}
                  className={`p-3.5 ${row.passed ? 'bg-white' : 'bg-red-50'}`}
                >
                  <div className="flex items-start gap-2.5">
                    {row.passed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 space-y-1">
                      <p className="text-base font-bold text-slate-900">
                        {row.passed ? '✅' : '❌'} {row.name}
                      </p>
                      <p className="text-sm text-slate-700 font-mono-nums">
                        <strong>{t('settings.selfTestExpected')}:</strong> {row.expected}
                      </p>
                      <p className="text-sm text-slate-700 font-mono-nums">
                        <strong>{t('settings.selfTestActual')}:</strong> {row.actual}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Card>

      {/* Keyboard Shortcuts */}
      <Card padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <Keyboard className="w-5 h-5 text-teal-800 shrink-0" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('settings.shortcutsSection')}
            </h2>
            <p className="text-sm text-slate-700">
              {t('settings.shortcutsSubtitle')}
            </p>
          </div>
        </div>
        <dl className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
          {[
            { k: 'settings.shortcutQuickAddKey', d: 'settings.shortcutQuickAddDesc' },
            { k: 'settings.shortcutSaveKey', d: 'settings.shortcutSaveDesc' },
            { k: 'settings.shortcutSaveNewKey', d: 'settings.shortcutSaveNewDesc' },
            { k: 'settings.shortcutCloseKey', d: 'settings.shortcutCloseDesc' },
            { k: 'settings.shortcutCoachKey', d: 'settings.shortcutCoachDesc' },
          ].map((item) => (
            <div
              key={item.k}
              className="px-4 py-3 bg-white flex items-center justify-between gap-4"
            >
              <dd className="text-base text-slate-800 font-medium">{t(item.d)}</dd>
              <dt className="shrink-0">
                <kbd className="px-2.5 py-1 text-sm font-bold text-slate-900 bg-slate-100 border border-slate-300 rounded-lg">
                  {t(item.k)}
                </kbd>
              </dt>
            </div>
          ))}
        </dl>
      </Card>

      {/* Regenerate Invite Code Confirmation Modal */}
      <Modal
        open={ctrl.regenerateModalOpen}
        title={t('account.regenerateTitle')}
        onClose={() => ctrl.setRegenerateModalOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={ctrl.regenerating}
              onClick={() => ctrl.setRegenerateModalOpen(false)}
            >
              {t('app.cancel')}
            </Button>
            <Button
              variant="danger"
              disabled={ctrl.regenerating}
              onClick={() => void ctrl.handleConfirmRegenerateInvite()}
            >
              {t('app.confirm')}
            </Button>
          </>
        }
      >
        <p className="text-base text-slate-800 leading-relaxed">
          {t('account.regenerateConfirm')}
        </p>
      </Modal>

      {/* Load Seed Confirmation Modal (cloud mode) */}
      <Modal
        open={ctrl.seedModalOpen}
        title={t('settings.loadSeedModalTitle')}
        onClose={() => ctrl.setSeedModalOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => ctrl.setSeedModalOpen(false)}
            >
              {t('app.cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={() => void ctrl.handleConfirmLoadSeed()}
            >
              {t('app.confirm')}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-base text-slate-700 leading-relaxed">
            {t('settings.loadSeedModalBody')}
          </p>
          {ctrl.repositoryMode === 'cloud' ? (
            <p className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-base font-bold text-red-800">
              {t('settings.clearAllCloudWarning')}
            </p>
          ) : null}
        </div>
      </Modal>

      {/* Clear All Confirmation Modal */}
      <Modal
        open={ctrl.clearModalOpen}
        title={t('settings.clearAllModalTitle')}
        onClose={() => ctrl.setClearModalOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => ctrl.setClearModalOpen(false)}
            >
              {t('app.cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={() => void ctrl.handleConfirmClearAll()}
            >
              {t('app.confirm')}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-base text-slate-700 leading-relaxed">
            {t('settings.clearAllModalBody')}
          </p>
          {ctrl.repositoryMode === 'cloud' ? (
            <p className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-base font-bold text-red-800">
              {t('settings.clearAllCloudWarning')}
            </p>
          ) : null}
        </div>
      </Modal>

      {/* Mobile-only single-line build footer */}
      <p className="presentation-hide md:hidden text-[13px] text-slate-700 tabular-nums text-center pt-2 truncate">
        {ctrl.buildInfo.footerLine}
      </p>
    </div>
  );
};
