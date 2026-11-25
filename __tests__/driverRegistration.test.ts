import { ApiError } from '../src/api/errors';
import { requiredDocuments } from '../src/config/driverRegistration';
import {
  payoutUpdate,
  personalUpdate,
  profileDraft,
  profileErrors,
} from '../src/driver/profile';
import {
  normalizeIban,
  validateDocuments,
  validateLicence,
  validatePersonal,
  validateReferences,
  validateVehicle,
} from '../src/driver/validation';
import type { RegistrationDraft } from '../src/driver/RegistrationContext';
import { formatCnic, normalizeCnic } from '../src/utils/cnic';
import { ageOn, isNotPast, parseDate, toDdMmYyyy } from '../src/utils/date';

const TODAY = new Date(2026, 9, 12);

const draft = (patch: Partial<RegistrationDraft> = {}): RegistrationDraft => ({
  fullName: 'Ali Khan',
  cnic: '35202-1234567-1',
  cnicOnFile: null,
  dateOfBirth: '15/06/1990',
  address: 'House 12, Street 4, Lalkurti, Rawalpindi',
  city: 'Rawalpindi',
  emergencyName: 'Sara Khan',
  emergencyPhone: '03011234567',
  identityConsent: true,
  licenceNumber: 'RWP-123456',
  licenceCategory: 'ltv',
  licenceExpiry: '31/12/2028',
  services: ['taxi'],
  districts: ['rawalpindi'],
  reference1Name: 'Hamza Raza',
  reference1Phone: '03021234567',
  reference2Name: 'Ahmed Khan',
  reference2Phone: '03031234567',
  payoutMethod: 'jazzcash',
  payoutTitle: 'Ali Khan',
  payoutAccount: '03001234567',
  payoutAccountOnFile: null,
  ownsVehicle: false,
  vehicleModel: '',
  vehicleYear: '',
  vehiclePlate: '',
  vehicleColour: '',
  vehicleInOwnName: null,
  cngFitted: null,
  documents: {},
  expiries: {},
  declaration: true,
  ...patch,
});

const ids = (answers: Parameters<typeof requiredDocuments>[0]) =>
  requiredDocuments(answers).flatMap(group =>
    group.documents.map(spec => spec.id),
  );

test('normalizeCnic accepts 13 digits with or without dashes', () => {
  expect(normalizeCnic('35202-1234567-1')).toBe('3520212345671');
  expect(normalizeCnic('3520212345671')).toBe('3520212345671');
  expect(formatCnic('3520212345671')).toBe('35202-1234567-1');
});

test.each(['', '35202-1234567', '35202-1234567-12', '0520212345671'])(
  'normalizeCnic rejects "%s"',
  input => {
    expect(normalizeCnic(input)).toBeNull();
  },
);

test('parseDate reads DD/MM/YYYY and rejects impossible dates', () => {
  expect(parseDate('05/03/2027')).toEqual(new Date(2027, 2, 5));
  expect(parseDate('5-3-2027')).toEqual(new Date(2027, 2, 5));
  expect(parseDate('31/02/2027')).toBeNull();
  expect(parseDate('2027-03-05')).toBeNull();
  expect(parseDate('')).toBeNull();
});

test('toDdMmYyyy writes what parseDate reads', () => {
  expect(toDdMmYyyy(new Date(2027, 2, 5))).toBe('05/03/2027');
  expect(parseDate(toDdMmYyyy(new Date(2026, 11, 31)))).toEqual(
    new Date(2026, 11, 31),
  );
});

test('ageOn counts completed years', () => {
  expect(ageOn(new Date(2008, 9, 12), TODAY)).toBe(18);
  expect(ageOn(new Date(2008, 9, 13), TODAY)).toBe(17);
  expect(ageOn(new Date(1990, 5, 15), TODAY)).toBe(36);
});

test('drivers must give a date of birth and be at least 18', () => {
  expect(validatePersonal(draft(), TODAY)).toEqual({});
  expect(validatePersonal(draft({ dateOfBirth: '' }), TODAY)).toEqual({
    dateOfBirth: 'Choose your date of birth.',
  });
  expect(validatePersonal(draft({ dateOfBirth: '12/10/2008' }), TODAY)).toEqual(
    {},
  );
  expect(validatePersonal(draft({ dateOfBirth: '13/10/2008' }), TODAY)).toEqual(
    {
      dateOfBirth: 'You must be at least 18 to drive with Blisscars247.',
    },
  );
});

test('isNotPast treats today as still valid', () => {
  expect(isNotPast(new Date(2026, 9, 12), TODAY)).toBe(true);
  expect(isNotPast(new Date(2026, 9, 11), TODAY)).toBe(false);
});

test('normalizeIban accepts a spaced Pakistani IBAN only', () => {
  expect(normalizeIban('pk36 scbl 0000 0011 2345 6702')).toBe(
    'PK36SCBL0000001123456702',
  );
  expect(normalizeIban('PK36SCBL000000112345670')).toBeNull();
  expect(normalizeIban('GB36SCBL0000001123456702')).toBeNull();
});

test('an expired licence is rejected', () => {
  expect(validateLicence(draft(), TODAY)).toEqual({});
  expect(
    validateLicence(draft({ licenceExpiry: '11/10/2026' }), TODAY),
  ).toHaveProperty('licenceExpiry');
});

test('references must be two different people and payout must match method', () => {
  expect(validateReferences(draft())).toEqual({});
  expect(
    validateReferences(draft({ reference2Phone: '0302 1234567' })),
  ).toEqual({ reference2Phone: 'Give two different references.' });
  expect(validateReferences(draft({ payoutMethod: 'bank' }))).toHaveProperty(
    'payoutAccount',
  );
});

test('a city is required, and details already on file may be left blank', () => {
  expect(validatePersonal(draft({ city: null }), TODAY)).toEqual({
    city: 'Choose the city you live in.',
  });
  expect(validatePersonal(draft({ cnic: '' }), TODAY)).toHaveProperty('cnic');
  expect(
    validatePersonal(draft({ cnic: '', cnicOnFile: '*****-*******-1' }), TODAY),
  ).toEqual({});
  expect(
    validateReferences(
      draft({
        payoutMethod: 'bank',
        payoutAccount: '',
        payoutAccountOnFile: '6702',
      }),
    ),
  ).toEqual({});
});

test('registration steps become driver profile updates', () => {
  expect(personalUpdate(draft({ fullName: ' Ali Khan ' }))).toEqual({
    name: 'Ali Khan',
    address: 'House 12, Street 4, Lalkurti, Rawalpindi',
    city: 'Rawalpindi',
    cnic: '35202-1234567-1',
  });
  expect(
    personalUpdate(draft({ cnic: '', cnicOnFile: '*****-*******-1' })),
  ).not.toHaveProperty('cnic');

  expect(payoutUpdate(draft({ payoutAccount: '0300 1234567' }))).toEqual({
    payout_method: 'jazzcash',
    payout_account_title: 'Ali Khan',
    payout_account_number: '03001234567',
  });
  expect(
    payoutUpdate(
      draft({
        payoutMethod: 'bank',
        payoutAccount: 'pk36 scbl 0000 0011 2345 6702',
      }),
    ),
  ).toMatchObject({
    payout_method: 'bank_account',
    payout_account_number: 'PK36SCBL0000001123456702',
  });
});

test('a returning driver starts from what the server holds', () => {
  expect(
    profileDraft({
      id: 7,
      type: 'driver',
      phone: '+923001234567',
      name: 'Ali Khan',
      cnic_masked: '*****-*******-1',
      address: 'House 12, Street 4, Lalkurti',
      city: 'Rawalpindi',
      payout: {
        method: 'bank_account',
        account_title: 'Ali Khan',
        account_number_last4: '6702',
      },
      locale: 'en',
      status: 'profile_incomplete',
      status_reason: null,
      profile_complete: false,
      missing_profile_fields: [],
      can_edit_profile: true,
      created_at: '2026-11-23T19:40:12+05:00',
    }),
  ).toEqual({
    fullName: 'Ali Khan',
    address: 'House 12, Street 4, Lalkurti',
    city: 'Rawalpindi',
    cnicOnFile: '*****-*******-1',
    payoutMethod: 'bank',
    payoutTitle: 'Ali Khan',
    payoutAccountOnFile: '6702',
  });
});

test('profile save errors land on the fields the driver filled in', () => {
  expect(
    profileErrors(
      new ApiError(422, {
        message: 'The CNIC must be 13 digits.',
        errors: {
          cnic: ['The CNIC must be 13 digits.'],
          payout_account_number: ['Too long.'],
        },
      }),
    ),
  ).toEqual({
    fields: { cnic: 'The CNIC must be 13 digits.', payoutAccount: 'Too long.' },
    form: undefined,
  });
  expect(
    profileErrors(
      new ApiError(409, {
        message: 'This CNIC is registered to another driver.',
        code: 'cnic_already_registered',
      }),
    ),
  ).toEqual({ fields: { cnic: 'This CNIC is registered to another driver.' } });
  expect(
    profileErrors(
      new ApiError(409, {
        message: 'Profile changes go through support.',
        code: 'profile_locked',
      }),
    ),
  ).toEqual({ fields: {}, form: 'Profile changes go through support.' });
});

test('vehicle details are only required for an own vehicle', () => {
  expect(validateVehicle(draft(), TODAY)).toEqual({});
  expect(validateVehicle(draft({ ownsVehicle: null }), TODAY)).toHaveProperty(
    'ownsVehicle',
  );
  expect(
    Object.keys(validateVehicle(draft({ ownsVehicle: true }), TODAY)).sort(),
  ).toEqual([
    'cngFitted',
    'vehicleColour',
    'vehicleInOwnName',
    'vehicleModel',
    'vehiclePlate',
    'vehicleYear',
  ]);
});

test('required documents follow the vehicle answers', () => {
  const fleet = ids({
    ownsVehicle: false,
    vehicleInOwnName: null,
    cngFitted: null,
    districts: ['ict'],
  });
  expect(fleet).toContain('policeCertificate');
  expect(fleet).not.toContain('registrationBook');

  const own = ids({
    ownsVehicle: true,
    vehicleInOwnName: true,
    cngFitted: false,
    districts: ['rawalpindi'],
  });
  expect(own).toContain('routePermitRawalpindi');
  expect(own).not.toContain('routePermitIct');
  expect(own).not.toContain('authorityLetter');
  expect(own).not.toContain('cngCertificate');

  const borrowed = ids({
    ownsVehicle: true,
    vehicleInOwnName: false,
    cngFitted: true,
    districts: ['ict', 'rawalpindi'],
  });
  expect(borrowed).toEqual(
    expect.arrayContaining([
      'authorityLetter',
      'cngCertificate',
      'routePermitIct',
      'routePermitRawalpindi',
    ]),
  );
});

test('documents need a photo, and a future date where they expire', () => {
  const own = draft({
    ownsVehicle: true,
    vehicleInOwnName: true,
    cngFitted: false,
  });
  const documents: RegistrationDraft['documents'] = {};
  const expiries: RegistrationDraft['expiries'] = {};
  requiredDocuments(own).forEach(group =>
    group.documents.forEach(spec => {
      documents[spec.id] = { uri: 'file://doc.jpg' };
      if (spec.expires) {
        expiries[spec.id] = '31/12/2027';
      }
    }),
  );

  expect(validateDocuments({ ...own, documents, expiries }, TODAY)).toEqual({});
  expect(
    validateDocuments(
      {
        ...own,
        documents: { ...documents, cnicBack: undefined },
        expiries: { ...expiries, insurance: '01/01/2026' },
      },
      TODAY,
    ),
  ).toEqual({
    cnicBack: 'Add a photo of this document.',
    insuranceExpiry: 'This document has expired.',
  });
  expect(validateDocuments(draft({ declaration: false }), TODAY)).toMatchObject(
    { declaration: 'Please confirm to submit.', photo: expect.any(String) },
  );
});
