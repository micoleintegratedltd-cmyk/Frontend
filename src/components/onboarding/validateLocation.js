/** Errors for an address (account addresses): { state, city, address }, '' when fine. */
export function validateLocation(location) {
  return {
    state: location.state ? '' : 'Choose your state',
    city: location.city ? '' : 'Choose your city or area',
    address: location.address.trim() ? '' : 'Enter the address providers should come to',
  };
}
