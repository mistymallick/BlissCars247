import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '../auth/AuthContext';
import { wholeMonthsBetween } from '../utils/date';
import { normalizePkMobile } from '../utils/phone';
import type { PickedImage } from '../utils/pickImage';
import { type DriverDocument, isLapsed } from './documents';
import type { JobResponse, JobResponses } from './jobs';
import { type DriverData, sampleDriverData } from './sampleData';
import {
  type CommissionStep,
  commissionStep,
  type MonthScore,
  scoreMonth,
  type WeeklyBonus,
  weeklyBonus,
} from './scorecard';

type DriverAppValue = {
  today: Date;
  driver: DriverData;
  phone: string;
  online: boolean;
  // Lapsed documents block going online until compliance approves a renewal.
  blockingDocuments: DriverDocument[];
  setOnline: (online: boolean) => void;
  responses: JobResponses;
  respond: (jobId: string, response: JobResponse) => void;
  renewals: Record<string, PickedImage | undefined>;
  uploadRenewal: (documentId: string, image: PickedImage) => void;
  appeals: Record<string, string | undefined>;
  submitAppeal: (warningId: string, message: string) => void;
  // This month to date first, then completed months.
  scores: MonthScore[];
  tenureMonths: number;
  commission: CommissionStep;
  bonus: WeeklyBonus;
};

const DriverAppContext = createContext<DriverAppValue | null>(null);

// Approved-driver state lives in memory only until the driver API exists.
export function DriverAppProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const account = session?.account;
  const [today] = useState(() => new Date());
  // Sample jobs, scores and documents until the driver API serves them.
  const driver = useMemo(() => {
    const sample = sampleDriverData(today);
    return account?.name ? { ...sample, name: account.name } : sample;
  }, [today, account?.name]);
  const [onlineChoice, setOnline] = useState(true);
  const [responses, setResponses] = useState<JobResponses>({});
  const [renewals, setRenewals] = useState<
    Record<string, PickedImage | undefined>
  >({});
  const [appeals, setAppeals] = useState<Record<string, string | undefined>>(
    {},
  );

  const blockingDocuments = useMemo(
    () => driver.documents.filter(doc => isLapsed(doc, today)),
    [driver, today],
  );
  const online = onlineChoice && blockingDocuments.length === 0;

  const { scores, tenureMonths, commission, bonus } = useMemo(() => {
    const scored = driver.months.map(scoreMonth);
    const completed = scored.slice(1);
    const tenure = wholeMonthsBetween(driver.joinedOn, today);
    return {
      scores: scored,
      tenureMonths: tenure,
      commission: commissionStep(
        tenure,
        completed.map(score => score.band.id),
      ),
      // Bonus eligibility follows the last completed scorecard.
      bonus: weeklyBonus(
        driver.week.rides,
        driver.week.complaints,
        (completed[0] ?? scored[0]).band,
      ),
    };
  }, [driver, today]);

  // TODO: send responses, renewals and appeals to the driver API.
  const respond = useCallback(
    (jobId: string, response: JobResponse) =>
      setResponses(prev => ({ ...prev, [jobId]: response })),
    [],
  );
  const uploadRenewal = useCallback(
    (documentId: string, image: PickedImage) =>
      setRenewals(prev => ({ ...prev, [documentId]: image })),
    [],
  );
  const submitAppeal = useCallback(
    (warningId: string, message: string) =>
      setAppeals(prev => ({ ...prev, [warningId]: message })),
    [],
  );

  const value = useMemo(
    () => ({
      today,
      driver,
      phone: normalizePkMobile(account?.phone ?? '') ?? '',
      online,
      blockingDocuments,
      setOnline,
      responses,
      respond,
      renewals,
      uploadRenewal,
      appeals,
      submitAppeal,
      scores,
      tenureMonths,
      commission,
      bonus,
    }),
    [
      today,
      driver,
      account?.phone,
      online,
      blockingDocuments,
      responses,
      respond,
      renewals,
      uploadRenewal,
      appeals,
      submitAppeal,
      scores,
      tenureMonths,
      commission,
      bonus,
    ],
  );

  return (
    <DriverAppContext.Provider value={value}>
      {children}
    </DriverAppContext.Provider>
  );
}

export function useDriverApp(): DriverAppValue {
  const value = useContext(DriverAppContext);
  if (!value) {
    throw new Error('useDriverApp must be used inside DriverAppProvider');
  }
  return value;
}
