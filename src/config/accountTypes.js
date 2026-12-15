// Account types. Only Individual account type is available for registration.
export const ACCOUNT_TYPES = {
  individual: {
    value: 'individual',
    label: 'Individual',
    description: 'Organise personal tasks, manage daily activities and stay on top of your priorities.',
    stepEyebrow: 'Create an account',
    heading: 'Create your account',
    subheading: 'Set up IBTask for your personal tasks and priorities.',
  },
}

export function isAccountType(value) {
  return Object.prototype.hasOwnProperty.call(ACCOUNT_TYPES, value)
}
