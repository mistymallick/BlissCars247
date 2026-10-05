export type Role = 'passenger' | 'driver';

type RoleConfig = {
  label: string;
  description: string;
  loginTitle: string;
  loginSubtitle: string;
  signupTitle: string;
  signupSubtitle: string;
  agreement: string;
  signupNote?: string;
};

// Per-role copy for the shared auth screens.
export const ROLES: Record<Role, RoleConfig> = {
  passenger: {
    label: 'Passenger',
    description: 'Book taxis, rentals, school runs, weddings and events.',
    loginTitle: 'Welcome back',
    loginSubtitle: 'Use your mobile number to continue',
    signupTitle: 'Create your account',
    signupSubtitle: 'Travel, rent and plan with one account',
    agreement: 'I agree to the Terms, Privacy Policy and Safety guidelines.',
  },
  driver: {
    label: 'Driver',
    description: 'Accept jobs across six service types and track earnings.',
    loginTitle: 'Sign in',
    loginSubtitle: 'Use your registered mobile number',
    signupTitle: 'Drive with Bliss',
    signupSubtitle: 'Register to receive jobs across six service types',
    agreement: 'I accept the Driver Agreement, Terms and Privacy Policy.',
    signupNote:
      'Verification is required before going online. You will add your CNIC, licence and vehicle documents after verifying your number.',
  },
};

export const ROLE_ORDER: Role[] = ['passenger', 'driver'];
