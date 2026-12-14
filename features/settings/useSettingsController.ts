import { useEffect, useMemo, useState } from 'react';
import { getLocalToday } from '../../core/dates';
import { runEngineSelfTests, SelfTestRow } from '../../core/engine/selfTest';
import { minorToMajorInt, parseTryToMinor } from '../../core/money';
import { t } from '../../i18n/t';
import { BUILD_INFO, formatBuildTime } from '../../shared/buildInfo';
import { useBudget } from '../../state/BudgetProvider';

export function useSettingsController() {
  const {
    data,
    updateHousehold,
    addMember,
    removeMember,
    exportJson,
    importJson,
    loadSeed,
    clearAll,
    showToast,
  } = useBudget();

  const [householdName, setHouseholdName] = useState(data.household.name);
  const [savingsGoalInput, setSavingsGoalInput] = useState(
    String(minorToMajorInt(data.household.monthlySavingsGoalMinor))
  );
  const [newMemberName, setNewMemberName] = useState('');
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [testResults, setTestResults] = useState<SelfTestRow[] | null>(null);

  useEffect(() => {
    setHouseholdName(data.household.name);
    setSavingsGoalInput(String(minorToMajorInt(data.household.monthlySavingsGoalMinor)));
  }, [data.household.name, data.household.monthlySavingsGoalMinor]);

  const handleSaveHousehold = () => {
    const goalMinor = parseTryToMinor(savingsGoalInput);
    if (goalMinor === null) {
      return;
    }
    updateHousehold(householdName, goalMinor);
    showToast(t('settings.householdSavedToast'));
  };

  const handleAddMember = () => {
    if (!newMemberName.trim()) {
      return;
    }
    addMember(newMemberName);
    setNewMemberName('');
    showToast(t('settings.memberAddedToast'));
  };

  const handleRemoveMember = (id: string) => {
    removeMember(id);
    showToast(t('settings.memberRemovedToast'));
  };

  const handleExportJson = () => {
    const json = exportJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evbutce-yedek-${getLocalToday()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(t('settings.exportSuccessToast'));
  };

  const handleImportFile = async (file: File | null) => {
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      const ok = importJson(text);
      if (ok) {
        showToast(t('settings.importSuccessToast'));
      } else {
        showToast(t('settings.importErrorToast'), 'error');
      }
    } catch {
      showToast(t('settings.importErrorToast'), 'error');
    }
  };

  const handleLoadSeed = () => {
    loadSeed();
    showToast(t('settings.seedLoadedToast'), 'info');
  };

  const handleConfirmClearAll = () => {
    clearAll();
    setClearModalOpen(false);
    showToast(t('settings.clearedToast'), 'info');
  };

  const handleRunSelfTests = () => {
    const rows = runEngineSelfTests();
    setTestResults(rows);
  };

  const buildInfo = useMemo(() => {
    const formattedTime = formatBuildTime(BUILD_INFO.buildTimeIso);
    return {
      version: BUILD_INFO.version,
      formattedTime,
      commitSha: BUILD_INFO.commitSha,
      branch: BUILD_INFO.branch,
      isLocal: BUILD_INFO.isLocal,
      footerLine: t('buildInfo.footerLine', {
        version: BUILD_INFO.version,
        time: formattedTime,
        commit: BUILD_INFO.commitSha,
      }),
    };
  }, []);

  return {
    buildInfo,
    householdName,
    setHouseholdName,
    savingsGoalInput,
    setSavingsGoalInput,
    handleSaveHousehold,
    members: data.members,
    newMemberName,
    setNewMemberName,
    handleAddMember,
    handleRemoveMember,
    handleExportJson,
    handleImportFile,
    handleLoadSeed,
    clearModalOpen,
    setClearModalOpen,
    handleConfirmClearAll,
    testResults,
    handleRunSelfTests,
  };
}
