export const CATEGORIES = [
  { value: 'ID_CARD', label: 'ID Card' },
  { value: 'WALLET', label: 'Wallet' },
  { value: 'PHONE', label: 'Mobile Phone' },
  { value: 'KEYS', label: 'Keys' },
  { value: 'NOTEBOOK', label: 'Notebook' },
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'BOTTLE_BAG', label: 'Bottle / Bag' },
  { value: 'OTHER', label: 'Other' },
];

export const ZONES = [
  { value: 'MAIN_BLOCK', label: 'Main Block' },
  { value: 'LIBRARY', label: 'Library' },
  { value: 'CANTEEN', label: 'Canteen' },
  { value: 'AUDITORIUM', label: 'Auditorium' },
  { value: 'LAB_COMPLEX', label: 'Lab Complex' },
  { value: 'SPORTS_GROUND', label: 'Sports Ground' },
  { value: 'HOSTEL_AREA', label: 'Hostel Area' },
  { value: 'PARKING_LOT', label: 'Parking Lot' },
];

export const STATUS_STYLES = {
  OPEN: 'bg-gray-50 text-black border border-black/70',
  HANDOVER_READY: 'bg-gray-50 text-black border border-black/70',
  RETURNED: 'bg-gray-50 text-black border border-black/70',
  EXPIRED: 'bg-gray-50 text-black border border-black/70',
};

export function formatEnum(value) {
  return value ? value.replace(/_/g, ' ') : '';
}