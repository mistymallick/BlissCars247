import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '../auth/AuthContext';
import type {
  District,
  DocumentId,
  LicenceCategory,
  PayoutMethod,
  ServiceId,
} from '../config/driverRegistration';
import type { PickedImage } from '../utils/pickImage';

export type RegistrationDraft = {
  fullName: string;
  cnic: string;
  dateOfBirth: string;
  address: string;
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
  draft: RegistrationDraft;
  submitted: boolean;
  update: (patch: Partial<RegistrationDraft>) => void;
  setDocument: (id: DocumentId, image: PickedImage) => void;
  setExpiry: (id: DocumentId, expiry: string) => void;
  submit: () => void;
};

const emptyDraft = (fullName: string): RegistrationDraft => ({
  fullName,
  cnic: '',
  dateOfBirth: '',
  address: '',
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

// The draft lives in memory only until the onboarding API and storage exist.
export function DriverRegistrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session } = useAuth();
  const [draft, setDraft] = useState(() => emptyDraft(session?.name ?? ''));
  const [submitted, setSubmitted] = useState(false);

  const update = useCallback(
    (patch: Partial<RegistrationDraft>) =>
      setDraft(prev => ({ ...prev, ...patch })),
    [],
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
    () => ({ draft, submitted, update, setDocument, setExpiry, submit }),
    [draft, submitted, update, setDocument, setExpiry, submit],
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
