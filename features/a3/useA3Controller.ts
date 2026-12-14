import { useEffect, useMemo, useState } from 'react';
import { formatDateTr, formatMonthTr, getMonthEndDate } from '../../core/dates';
import { formatMoney, minorToMajorInt, parseTryToMinor } from '../../core/money';
import { Countermeasure, MeasureStatus } from '../../core/types';
import { t } from '../../i18n/t';
import { useBudget } from '../../state/BudgetProvider';

export function useA3Controller() {
  const {
    data,
    selectedMonth,
    effectiveToday,
    summary,
    saveA3Notes,
    upsertMeasure,
    deleteMeasure,
    showToast,
  } = useBudget();

  const monthLabel = useMemo(() => formatMonthTr(selectedMonth), [selectedMonth]);
  const monthEndDate = useMemo(() => getMonthEndDate(selectedMonth), [selectedMonth]);

  const defaultTopic = useMemo(() => {
    const key =
      summary.forecast.overrunMinor > 0
        ? 'a3.defaultTopicOverrun'
        : 'a3.defaultTopicSafe';
    return t(key, {
      month: monthLabel,
      goal: formatMoney(summary.savingsGoalMinor),
    });
  }, [summary.forecast.overrunMinor, summary.savingsGoalMinor, monthLabel]);

  const savedNotes = useMemo(
    () => data.a3Notes.find((n) => n.month === selectedMonth) ?? null,
    [data.a3Notes, selectedMonth]
  );

  const [topic, setTopic] = useState(savedNotes?.topic || defaultTopic);
  const [background, setBackground] = useState(savedNotes?.background || '');
  const [whys, setWhys] = useState<string[]>(() => {
    const arr = savedNotes?.whys ?? [];
    return [0, 1, 2, 3, 4].map((i) => arr[i] ?? '');
  });
  const [followUpNote, setFollowUpNote] = useState(savedNotes?.followUpNote || '');

  useEffect(() => {
    setTopic(savedNotes?.topic || defaultTopic);
    setBackground(savedNotes?.background || '');
    const arr = savedNotes?.whys ?? [];
    setWhys([0, 1, 2, 3, 4].map((i) => arr[i] ?? ''));
    setFollowUpNote(savedNotes?.followUpNote || '');
  }, [savedNotes, defaultTopic, selectedMonth]);

  const persistNotes = (
    nextTopic: string,
    nextBg: string,
    nextWhys: string[],
    nextFollowUp: string
  ) => {
    saveA3Notes({
      month: selectedMonth,
      topic: nextTopic,
      background: nextBg,
      whys: nextWhys,
      followUpNote: nextFollowUp,
    });
  };

  const handleSaveNotesClick = () => {
    persistNotes(topic, background, whys, followUpNote);
    showToast(t('a3.savedNoteToast'));
  };

  const updateWhy = (index: number, value: string) => {
    setWhys((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const monthMeasures = useMemo(
    () => data.countermeasures.filter((cm) => cm.month === selectedMonth),
    [data.countermeasures, selectedMonth]
  );

  const memberMap = useMemo(
    () => new Map(data.members.map((m) => [m.id, m])),
    [data.members]
  );

  const plannedTotalSavingMinor = useMemo(
    () => monthMeasures.reduce((s, m) => s + m.expectedSavingMinor, 0),
    [monthMeasures]
  );

  const actualTotalSavingMinor = useMemo(
    () => monthMeasures.reduce((s, m) => s + (m.actualSavingMinor ?? 0), 0),
    [monthMeasures]
  );

  // Measure modal state
  const [measureModalOpen, setMeasureModalOpen] = useState(false);
  const [editingMeasureId, setEditingMeasureId] = useState<string | null>(null);
  const [mWhat, setMWhat] = useState('');
  const [mOwnerId, setMOwnerId] = useState('');
  const [mDueDate, setMDueDate] = useState(monthEndDate);
  const [mWhere, setMWhere] = useState('');
  const [mCostInput, setMCostInput] = useState('0');
  const [mExpectedInput, setMExpectedInput] = useState('1000');
  const [mActualInput, setMActualInput] = useState('');
  const [mStatus, setMStatus] = useState<MeasureStatus>('planned');

  const [pendingDeleteMeasure, setPendingDeleteMeasure] =
    useState<Countermeasure | null>(null);

  const openNewMeasure = () => {
    setEditingMeasureId(null);
    setMWhat('');
    setMOwnerId(data.members[0]?.id ?? '');
    setMDueDate(monthEndDate);
    setMWhere('');
    setMCostInput('0');
    setMExpectedInput('1000');
    setMActualInput('');
    setMStatus('planned');
    setMeasureModalOpen(true);
  };

  const openEditMeasure = (cm: Countermeasure) => {
    setEditingMeasureId(cm.id);
    setMWhat(cm.what);
    setMOwnerId(cm.ownerMemberId ?? '');
    setMDueDate(cm.dueDate);
    setMWhere(cm.where);
    setMCostInput(String(minorToMajorInt(cm.costMinor)));
    setMExpectedInput(String(minorToMajorInt(cm.expectedSavingMinor)));
    setMActualInput(
      cm.actualSavingMinor !== null ? String(minorToMajorInt(cm.actualSavingMinor)) : ''
    );
    setMStatus(cm.status);
    setMeasureModalOpen(true);
  };

  const saveMeasureForm = () => {
    if (!mWhat.trim()) {
      return;
    }
    const costMinor = parseTryToMinor(mCostInput) ?? 0;
    const expectedSavingMinor = parseTryToMinor(mExpectedInput) ?? 0;
    const actualSavingMinor = mActualInput.trim()
      ? parseTryToMinor(mActualInput)
      : null;

    upsertMeasure({
      id: editingMeasureId ?? undefined,
      month: selectedMonth,
      what: mWhat.trim(),
      ownerMemberId: mOwnerId || null,
      dueDate: mDueDate || monthEndDate,
      where: mWhere.trim(),
      costMinor,
      expectedSavingMinor,
      actualSavingMinor,
      status: mStatus,
    });
    setMeasureModalOpen(false);
    showToast(t('a3.measureSavedToast'));
  };

  const updateMeasureStatus = (cm: Countermeasure, status: MeasureStatus) => {
    upsertMeasure({
      id: cm.id,
      month: cm.month,
      what: cm.what,
      ownerMemberId: cm.ownerMemberId,
      dueDate: cm.dueDate,
      where: cm.where,
      costMinor: cm.costMinor,
      expectedSavingMinor: cm.expectedSavingMinor,
      actualSavingMinor: cm.actualSavingMinor,
      status,
    });
  };

  const updateMeasureActual = (cm: Countermeasure, rawValue: string) => {
    const actualSavingMinor = rawValue.trim() ? parseTryToMinor(rawValue) : null;
    upsertMeasure({
      id: cm.id,
      month: cm.month,
      what: cm.what,
      ownerMemberId: cm.ownerMemberId,
      dueDate: cm.dueDate,
      where: cm.where,
      costMinor: cm.costMinor,
      expectedSavingMinor: cm.expectedSavingMinor,
      actualSavingMinor,
      status: cm.status,
    });
  };

  const confirmDeleteMeasure = () => {
    if (!pendingDeleteMeasure) {
      return;
    }
    deleteMeasure(pendingDeleteMeasure.id);
    setPendingDeleteMeasure(null);
    showToast(t('a3.measureDeletedToast'));
  };

  const handlePrint = () => {
    persistNotes(topic, background, whys, followUpNote);
    window.print();
  };

  return {
    householdName: data.household.name,
    members: data.members,
    memberMap,
    monthLabel,
    monthEndDateFormatted: formatDateTr(monthEndDate),
    checkDateFormatted: formatDateTr(effectiveToday),
    summary,
    topic,
    setTopic,
    background,
    setBackground,
    whys,
    updateWhy,
    followUpNote,
    setFollowUpNote,
    handleSaveNotesClick,
    persistNotes,
    monthMeasures,
    plannedTotalSavingMinor,
    actualTotalSavingMinor,
    measureModalOpen,
    setMeasureModalOpen,
    editingMeasureId,
    mWhat,
    setMWhat,
    mOwnerId,
    setMOwnerId,
    mDueDate,
    setMDueDate,
    mWhere,
    setMWhere,
    mCostInput,
    setMCostInput,
    mExpectedInput,
    setMExpectedInput,
    mActualInput,
    setMActualInput,
    mStatus,
    setMStatus,
    openNewMeasure,
    openEditMeasure,
    saveMeasureForm,
    updateMeasureStatus,
    updateMeasureActual,
    pendingDeleteMeasure,
    setPendingDeleteMeasure,
    confirmDeleteMeasure,
    handlePrint,
  };
}
