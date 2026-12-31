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
  computeDashboardSummary,
  deleteLicence,
  formatRelativeTime,
  getDaysRemaining,
  getLicenceStatus,
  loadActivities,
  loadLicences,
  renewLicence,
  subscribeToLicenceChanges,
} from './licenceService';
