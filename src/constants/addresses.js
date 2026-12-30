/** Labels a customer can give a saved address. */
export const ADDRESS_LABELS = ['Home', 'Work', 'Family', 'Other'];

/** A new address: the first one saved becomes the default. */
export const EMPTY_ADDRESS = {
  label: 'Home',
  default: false,
  state: '',
  city: '',
  address: '',
  landmark: '',
  coords: null,
};
