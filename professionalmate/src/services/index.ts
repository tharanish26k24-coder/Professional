export { apiConfig, apiRequest } from './api';
export type { RequestOptions } from './api';
export {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
  validateEmail,
  validateMobile,
  validateName,
  validatePassword,
  verifyRegisteredEmail,
} from './authService';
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
  subscribeToLicenceChanges,
  toggleChecklistItem,
  updateLicence,
} from './licenceService';
