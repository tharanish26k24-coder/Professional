import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  ActivityItem,
  ChecklistItem,
  DashboardSummary,
  LicenceAttachment,
  LicenceRecord,
  LicenceStatus,
  RenewalHistoryEntry,
} from '@/types';

const LICENCES_KEY = '@professionalmate_licences';
const ACTIVITIES_KEY = '@professionalmate_activities';

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeToLicenceChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function addDaysISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function getSeedLicences(): LicenceRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'lic-1',
      name: 'Board Medical Practice Licence',
      provider: 'State Medical Council',
      category: 'Medical',
      licenceNumber: 'MED-365-8821',
      expiryDate: addDaysISO(12),
      renewalCost: '$240/yr',
      updatedAt: now,
    },
    {
      id: 'lic-2',
      name: 'AWS Solutions Architect Cert',
      provider: 'Amazon Web Services',
      category: 'Technical Certification',
      licenceNumber: 'AWS-SA-4402',
      expiryDate: addDaysISO(24),
      renewalCost: '$180/yr',
      updatedAt: now,
    },
    {
      id: 'lic-3',
      name: 'Chartered Engineer Membership',
      provider: 'Engineering Council',
      category: 'Professional',
      licenceNumber: 'ENG-PRO-9910',
      expiryDate: addDaysISO(145),
      renewalCost: '$320/yr',
      updatedAt: now,
    },
    {
      id: 'lic-4',
      name: 'Commercial Driving Permit',
      provider: 'Transport Authority',
      category: 'Driving',
      licenceNumber: 'DL-COM-3109',
      expiryDate: addDaysISO(-5),
      renewalCost: '$120/yr',
      updatedAt: now,
    },
    {
      id: 'lic-5',
      name: 'Business Trade Registration',
      provider: 'City Registry',
      category: 'Business Registration',
      licenceNumber: 'BTR-2026-077',
      expiryDate: addDaysISO(210),
      renewalCost: '$320/yr',
      updatedAt: now,
    },
  ];
}

function getSeedActivities(): ActivityItem[] {
  const now = Date.now();
  return [
    {
      id: 'act-1',
      title: 'SSL Wildcard Certificate expiring soon',
      subtitle: 'Due in 24 days · DigiCert',
      timestamp: new Date(now - 1000 * 60 * 35).toISOString(),
      type: 'updated',
    },
    {
      id: 'act-2',
      title: 'Added Cloud Hosting Pro Plan',
      subtitle: 'AWS · Infrastructure',
      timestamp: new Date(now - 1000 * 60 * 60 * 5).toISOString(),
      type: 'added',
    },
    {
      id: 'act-3',
      title: 'Renewed Business Trade Permit',
      subtitle: 'Extended for 12 months',
      timestamp: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
      type: 'renewed',
    },
  ];
}

export function getDaysRemaining(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getLicenceStatus(expiryDate: string): LicenceStatus {
  const days = getDaysRemaining(expiryDate);
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring';
  return 'active';
}

export function getExpiryDisplay(expiryDate: string): {
  days: number;
  status: LicenceStatus;
  label: 'Active' | 'Expiring Soon' | 'Expired';
  detail: string;
  badgeTone: 'success' | 'primary' | 'neutral';
} {
  const days = getDaysRemaining(expiryDate);
  const status = getLicenceStatus(expiryDate);

  if (status === 'expired') {
    const overdue = Math.abs(days);
    return {
      days,
      status,
      label: 'Expired',
      detail: `Expired ${overdue} ${overdue === 1 ? 'day' : 'days'} ago`,
      badgeTone: 'neutral',
    };
  }

  if (status === 'expiring') {
    return {
      days,
      status,
      label: 'Expiring Soon',
      detail:
        days === 0
          ? 'Expires today'
          : `Due in ${days} ${days === 1 ? 'day' : 'days'}`,
      badgeTone: 'primary',
    };
  }

  return {
    days,
    status,
    label: 'Active',
    detail: `Expires in ${days} ${days === 1 ? 'day' : 'days'}`,
    badgeTone: 'success',
  };
}

export function computeDashboardSummary(licences: LicenceRecord[]): DashboardSummary {
  let active = 0;
  let expiring = 0;
  let expired = 0;

  for (const lic of licences) {
    const status = getLicenceStatus(lic.expiryDate);
    if (status === 'expired') expired += 1;
    else if (status === 'expiring') {
      expiring += 1;
      active += 1;
    } else {
      active += 1;
    }
  }

  const upcomingRenewals = [...licences]
    .filter((lic) => getDaysRemaining(lic.expiryDate) <= 30)
    .sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate));

  return {
    total: licences.length,
    active,
    expiring,
    expired,
    upcomingRenewals,
  };
}

export async function loadLicences(): Promise<LicenceRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(LICENCES_KEY);
    if (!raw) {
      const seed = getSeedLicences();
      await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LicenceRecord[]) : [];
  } catch {
    return [];
  }
}

export async function loadActivities(): Promise<ActivityItem[]> {
  try {
    const raw = await AsyncStorage.getItem(ACTIVITIES_KEY);
    if (!raw) {
      const seed = getSeedActivities();
      await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ActivityItem[]) : [];
  } catch {
    return [];
  }
}

async function appendActivity(item: Omit<ActivityItem, 'id' | 'timestamp'>): Promise<void> {
  const existing = await loadActivities();
  const next: ActivityItem = {
    ...item,
    id: `act-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  await AsyncStorage.setItem(ACTIVITIES_KEY, JSON.stringify([next, ...existing].slice(0, 20)));
}

export async function addLicence(input: {
  name: string;
  provider: string;
  category: string;
  licenceNumber: string;
  issueDate?: string;
  expiryDate: string;
  renewalCost?: string;
}): Promise<LicenceRecord> {
  const existing = await loadLicences();
  const record: LicenceRecord = {
    id: `lic-${Date.now()}`,
    name: input.name.trim(),
    provider: input.provider.trim(),
    category: input.category.trim() || 'General',
    licenceNumber: input.licenceNumber.trim() || `PM-${Date.now().toString().slice(-4)}`,
    issueDate: input.issueDate?.trim(),
    expiryDate: input.expiryDate.trim(),
    renewalCost: input.renewalCost?.trim(),
    updatedAt: new Date().toISOString(),
  };

  await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify([record, ...existing]));
  await appendActivity({
    title: `Added ${record.name}`,
    subtitle: `${record.provider} · Expires ${record.expiryDate}`,
    type: 'added',
  });
  notifyListeners();
  return record;
}

export async function getLicenceById(id: string): Promise<LicenceRecord | null> {
  const existing = await loadLicences();
  return existing.find((item) => item.id === id) ?? null;
}

export async function updateLicence(
  id: string,
  input: {
    name: string;
    provider: string;
    category: string;
    licenceNumber: string;
    issueDate?: string;
    expiryDate: string;
    renewalCost?: string;
    attachments?: LicenceAttachment[];
  },
): Promise<LicenceRecord | null> {
  const existing = await loadLicences();
  const index = existing.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updated: LicenceRecord = {
    ...existing[index],
    name: input.name.trim(),
    provider: input.provider.trim(),
    category: input.category.trim() || 'Other',
    licenceNumber: input.licenceNumber.trim(),
    issueDate: input.issueDate?.trim(),
    expiryDate: input.expiryDate.trim(),
    renewalCost: input.renewalCost?.trim(),
    attachments: input.attachments ?? existing[index].attachments,
    updatedAt: new Date().toISOString(),
  };

  existing[index] = updated;
  await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify(existing));
  await appendActivity({
    title: `Updated ${updated.name}`,
    subtitle: `${updated.category} · Expires ${updated.expiryDate}`,
    type: 'updated',
  });
  notifyListeners();
  return updated;
}

export async function addLicenceAttachment(
  licenceId: string,
  attachment: Omit<LicenceAttachment, 'id' | 'addedAt'>,
): Promise<LicenceRecord | null> {
  const existing = await loadLicences();
  const index = existing.findIndex((item) => item.id === licenceId);
  if (index === -1) return null;

  const record: LicenceAttachment = {
    ...attachment,
    id: `att-${Date.now()}`,
    addedAt: new Date().toISOString().split('T')[0],
  };

  const current = existing[index];
  const updated: LicenceRecord = {
    ...current,
    attachments: [...(current.attachments ?? []), record],
    updatedAt: new Date().toISOString(),
  };

  existing[index] = updated;
  await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify(existing));
  await appendActivity({
    title: `Attached ${record.name}`,
    subtitle: `${current.name} · ${record.type}`,
    type: 'updated',
  });
  notifyListeners();
  return updated;
}

export async function removeLicenceAttachment(
  licenceId: string,
  attachmentId: string,
): Promise<LicenceRecord | null> {
  const existing = await loadLicences();
  const index = existing.findIndex((item) => item.id === licenceId);
  if (index === -1) return null;

  const current = existing[index];
  const updated: LicenceRecord = {
    ...current,
    attachments: (current.attachments ?? []).filter((att) => att.id !== attachmentId),
    updatedAt: new Date().toISOString(),
  };

  existing[index] = updated;
  await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify(existing));
  notifyListeners();
  return updated;
}

export async function renewLicenceWithDate(
  id: string,
  newExpiryDate: string,
): Promise<LicenceRecord | null> {
  const existing = await loadLicences();
  const index = existing.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const current = existing[index];
  const historyEntry: RenewalHistoryEntry = {
    id: `ren-${Date.now()}`,
    previousExpiryDate: current.expiryDate,
    newExpiryDate: newExpiryDate.trim(),
    renewedAt: new Date().toISOString().split('T')[0],
    status: 'Completed',
  };

  const updated: LicenceRecord = {
    ...current,
    expiryDate: newExpiryDate.trim(),
    renewalHistory: [historyEntry, ...(current.renewalHistory ?? [])],
    updatedAt: new Date().toISOString(),
  };

  existing[index] = updated;
  await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify(existing));
  await appendActivity({
    title: `Renewed ${updated.name}`,
    subtitle: `${historyEntry.previousExpiryDate} → ${historyEntry.newExpiryDate}`,
    type: 'renewed',
  });
  notifyListeners();
  return updated;
}

export async function renewLicence(id: string, months = 12): Promise<LicenceRecord | null> {
  const existing = await loadLicences();
  const current = existing.find((item) => item.id === id);
  if (!current) return null;

  const baseDate = new Date(`${current.expiryDate}T00:00:00`);
  const today = new Date();
  const start = baseDate > today ? baseDate : today;
  start.setMonth(start.getMonth() + months);

  return renewLicenceWithDate(id, start.toISOString().split('T')[0]);
}

export async function deleteLicence(id: string): Promise<void> {
  const existing = await loadLicences();
  const target = existing.find((item) => item.id === id);
  const next = existing.filter((item) => item.id !== id);
  await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify(next));
  if (target) {
    await appendActivity({
      title: `Removed ${target.name}`,
      subtitle: `${target.provider} · ${target.licenceNumber}`,
      type: 'deleted',
    });
  }
  notifyListeners();
}

export function getDefaultChecklist(): ChecklistItem[] {
  return [
    { id: 'chk-1', group: 'Documents', label: 'Collect copy of existing licence', completed: false },
    { id: 'chk-2', group: 'Documents', label: 'Gather ID & proof of address', completed: false },
    { id: 'chk-3', group: 'Documents', label: 'Prepare supporting certificates', completed: false },
    { id: 'chk-4', group: 'Application Forms', label: 'Complete renewal application form', completed: false },
    { id: 'chk-5', group: 'Application Forms', label: 'Review and sign declarations', completed: false },
    { id: 'chk-6', group: 'Submission', label: 'Pay renewal fee & save receipt', completed: false },
    { id: 'chk-7', group: 'Submission', label: 'Submit application to authority', completed: false },
    { id: 'chk-8', group: 'Submission', label: 'Save confirmation reference number', completed: false },
  ];
}

export function getChecklistProgress(checklist?: ChecklistItem[]): {
  done: number;
  total: number;
  percent: number;
} {
  const items = checklist && checklist.length > 0 ? checklist : getDefaultChecklist();
  const done = items.filter((i) => i.completed).length;
  const total = items.length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, percent };
}

export async function toggleChecklistItem(
  licenceId: string,
  itemId: string,
): Promise<LicenceRecord | null> {
  const existing = await loadLicences();
  const index = existing.findIndex((item) => item.id === licenceId);
  if (index === -1) return null;

  const current = existing[index];
  const baseChecklist =
    current.renewalChecklist && current.renewalChecklist.length > 0
      ? current.renewalChecklist
      : getDefaultChecklist();

  const updatedChecklist = baseChecklist.map((task) =>
    task.id === itemId ? { ...task, completed: !task.completed } : task,
  );

  const updated: LicenceRecord = {
    ...current,
    renewalChecklist: updatedChecklist,
    updatedAt: new Date().toISOString(),
  };

  existing[index] = updated;
  await AsyncStorage.setItem(LICENCES_KEY, JSON.stringify(existing));

  const progress = getChecklistProgress(updatedChecklist);
  if (progress.done === progress.total) {
    await appendActivity({
      title: `Checklist completed: ${current.name}`,
      subtitle: 'All renewal tasks marked done',
      type: 'updated',
    });
  }

  notifyListeners();
  return updated;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
