export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface ProjectInfo {
  name: string;
  version: string;
  platform: string;
  router: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  mobile: string;
  password: string;
  avatarUri?: string;
  createdAt: string;
}

export interface AuthResult {
  ok: boolean;
  user?: Omit<UserAccount, 'password'>;
  error?: string;
}

export type LicenceStatus = 'active' | 'expiring' | 'expired';

export interface LicenceAttachment {
  id: string;
  name: string;
  type: 'PDF' | 'Image';
  uri: string;
  mimeType?: string;
  size?: number;
  addedAt: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  group: 'Documents' | 'Application Forms' | 'Submission';
  completed: boolean;
}

export interface RenewalHistoryEntry {
  id: string;
  previousExpiryDate: string;
  newExpiryDate: string;
  renewedAt: string; // YYYY-MM-DD
  status: 'Completed';
}

export interface LicenceRecord {
  id: string;
  name: string;
  provider: string;
  category: string;
  licenceNumber: string;
  issueDate?: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  renewalCost?: string;
  attachments?: LicenceAttachment[];
  renewalChecklist?: ChecklistItem[];
  renewalHistory?: RenewalHistoryEntry[];
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  type: 'added' | 'renewed' | 'updated' | 'deleted';
}

export interface DashboardSummary {
  total: number;
  active: number;
  expiring: number;
  expired: number;
  upcomingRenewals: LicenceRecord[];
}
