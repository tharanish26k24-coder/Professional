export { apiConfig, apiRequest } from './api';
export type { RequestOptions } from './api';
export {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
  updateCurrentUserProfile,
  validateEmail,
  validateMobile,
  validateName,
  validatePassword,
  verifyRegisteredEmail,
} from './authService';
export { deleteStoredFile, persistFileUri } from './fileStorage';
export {
  addLicence,
  addLicenceAttachment,
  computeDashboardSummary,
  deleteLicence,
  formatRelativeTime,
  getChecklistProgress,
  getDaysRemaining,
  getDefaultChecklist,
  getExpiryDisplay,
  getLicenceById,
  getLicenceStatus,
  loadActivities,
  loadLicences,
  removeLicenceAttachment,
  renewLicence,
  renewLicenceWithDate,
  subscribeToLicenceChanges,
  toggleChecklistItem,
  updateLicence,
} from './licenceService';
export {
  cancelAllScheduledReminders,
  requestNotificationPermissions,
  scheduleLicenceReminders,
} from './notificationService';
export {
  DEFAULT_REMINDER_PREFS,
  getNextReminderWindow,
  loadReminderPrefs,
  REMINDER_DAY_OPTIONS,
  saveReminderPrefs,
} from './reminderService';
export type { ReminderDayOption, ReminderPreferences } from './reminderService';
