export type LicenceCategoryMeta = {
  id: string;
  label: string;
  icon: { ios: string; android: string; web: string };
  color: string;
  softBg: string;
};

export const LICENCE_CATEGORIES: LicenceCategoryMeta[] = [
  {
    id: 'Professional',
    label: 'Professional',
    icon: { ios: 'briefcase.fill', android: 'work', web: 'work' },
    color: '#2563EB',
    softBg: '#EFF6FF',
  },
  {
    id: 'Medical',
    label: 'Medical',
    icon: { ios: 'cross.case.fill', android: 'medical_services', web: 'medical_services' },
    color: '#059669',
    softBg: '#ECFDF5',
  },
  {
    id: 'Driving',
    label: 'Driving',
    icon: { ios: 'car.fill', android: 'directions_car', web: 'directions_car' },
    color: '#D97706',
    softBg: '#FFFBEB',
  },
  {
    id: 'Business Registration',
    label: 'Business Registration',
    icon: { ios: 'building.2.fill', android: 'business', web: 'business' },
    color: '#4F46E5',
    softBg: '#EEF2FF',
  },
  {
    id: 'Technical Certification',
    label: 'Technical Certification',
    icon: { ios: 'cpu.fill', android: 'memory', web: 'memory' },
    color: '#0284C7',
    softBg: '#F0F9FF',
  },
  {
    id: 'Other',
    label: 'Other',
    icon: { ios: 'square.grid.2x2.fill', android: 'category', web: 'category' },
    color: '#64748B',
    softBg: '#F1F5F9',
  },
];

export function getCategoryMeta(category?: string): LicenceCategoryMeta {
  const normalized = (category ?? '').trim().toLowerCase();
  const match = LICENCE_CATEGORIES.find((item) => item.id.toLowerCase() === normalized);
  return match ?? LICENCE_CATEGORIES[LICENCE_CATEGORIES.length - 1];
}
