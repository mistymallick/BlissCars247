import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { updateDriverProfile } from '../api/profile';
import type { Driver, DriverCity, DriverProfileUpdate } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import type {
  District,
  DocumentId,
  LicenceCategory,
  PayoutMethod,
  ServiceId,
} from '../config/driverRegistration';
import type { PickedImage } from '../utils/pickImage';
import { profileDraft } from './profile';

export type RegistrationDraft = {
  fullName: string;
  cnic: string;
  // Masked CNIC already saved, e.g. "*****-*******-1": a blank CNIC keeps it.
  cnicOnFile: string | null;
  dateOfBirth: string;
  address: string;
  city: DriverCity | null;
  emergencyName: string;
  emergencyPhone: string;
  identityConsent: boolean;

  licenceNumber: string;
  licenceCategory: LicenceCategory | null;
  licenceExpiry: string;
  services: ServiceId[];
  districts: District[];

  reference1Name: string;
  reference1Phone: string;
  reference2Name: string;
  reference2Phone: string;
  payoutMethod: PayoutMethod | null;
  payoutTitle: string;
  payoutAccount: string;
  // Last four digits of the saved account: a blank account number keeps it.
  payoutAccountOnFile: string | null;

  ownsVehicle: boolean | null;
  vehicleModel: string;
  vehicleYear: string;
  vehiclePlate: string;
  vehicleColour: string;
  vehicleInOwnName: boolean | null;
  cngFitted: boolean | null;

  documents: Partial<Record<DocumentId, PickedImage>>;
  expiries: Partial<Record<DocumentId, string>>;
  declaration: boolean;
};

type RegistrationContextValue = {
  // The driver account as the server last returned it.
  driver: Driver | null;
  draft: RegistrationDraft;
  submitted: boolean;
  update: (patch: Partial<RegistrationDraft>) => void;
  // Saves to the driver profile API and refreshes the account.
  saveProfile: (update: DriverProfileUpdate) => Promise<void>;
  setDocument: (id: DocumentId, image: PickedImage) => void;
  setExpiry: (id: DocumentId, expiry: string) => void;
  submit: () => void;
};

const emptyDraft = (): RegistrationDraft => ({
  fullName: '',
  cnic: '',
  cnicOnFile: null,
  dateOfBirth: '',
  address: '',
  city: null,
  emergencyName: '',
  emergencyPhone: '',
  identityConsent: false,
  licenceNumber: '',
  licenceCategory: null,
  licenceExpiry: '',
  services: [],
  districts: [],
  reference1Name: '',
  reference1Phone: '',
  reference2Name: '',
  reference2Phone: '',
  payoutMethod: null,
  payoutTitle: '',
  payoutAccount: '',
  payoutAccountOnFile: null,
  ownsVehicle: null,
  vehicleModel: '',
  vehicleYear: '',
  vehiclePlate: '',
  vehicleColour: '',
  vehicleInOwnName: null,
  cngFitted: null,
  documents: {},
  expiries: {},
  declaration: false,
});

const RegistrationContext = createContext<RegistrationContextValue | null>(
  null,
);

// Personal details and payout are saved to the driver profile API as each
// step is completed. Licence, references, vehicle and documents stay in
// memory until their API exists.
export function DriverRegistrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, setAccount } = useAuth();
  const driver = session?.account.type === 'driver' ? session.account : null;
  const [draft, setDraft] = useState(() => ({
    ...emptyDraft(),
    ...profileDraft(driver),
  }));
  // A completed profile went through these steps at an earlier sign-in.
  const [submitted, setSubmitted] = useState(
    () => !!driver && driver.status !== 'profile_incomplete',
  );

  const update = useCallback(
    (patch: Partial<RegistrationDraft>) =>
      setDraft(prev => ({ ...prev, ...patch })),
    [],
  );
  const saveProfile = useCallback(
    async (profile: DriverProfileUpdate) => {
      setAccount(await updateDriverProfile(profile));
    },
    [setAccount],
  );
  const setDocument = useCallback(
    (id: DocumentId, image: PickedImage) =>
      setDraft(prev => ({
        ...prev,
        documents: { ...prev.documents, [id]: image },
      })),
    [],
  );
  const setExpiry = useCallback(
    (id: DocumentId, expiry: string) =>
      setDraft(prev => ({
        ...prev,
        expiries: { ...prev.expiries, [id]: expiry },
      })),
    [],
  );
  // TODO: upload the draft and documents to the onboarding API.
  const submit = useCallback(() => setSubmitted(true), []);

  const value = useMemo(
    () => ({
      driver,
      draft,
      submitted,
      update,
      saveProfile,
      setDocument,
      setExpiry,
      submit,
    }),
    [
      driver,
      draft,
      submitted,
      update,
      saveProfile,
      setDocument,
      setExpiry,
      submit,
    ],
  );

  return (
    <RegistrationContext.Provider value={value}>
      {children}
    </RegistrationContext.Provider>
  );
}

export function useDriverRegistration(): RegistrationContextValue {
  const value = useContext(RegistrationContext);
  if (!value) {
    throw new Error(
      'useDriverRegistration must be used inside DriverRegistrationProvider',
    );
  }
  return value;
}
