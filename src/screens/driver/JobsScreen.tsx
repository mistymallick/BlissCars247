import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { ChoiceGroup } from '../../components/ChoiceGroup';
import { JobCard } from '../../components/JobCard';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import {
  type Option,
  SERVICES,
  type ServiceId,
} from '../../config/driverRegistration';
import { useDriverApp } from '../../driver/DriverAppContext';
import { inboxJobs, type Job } from '../../driver/jobs';
import type { DriverTabScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';

type Filter = ServiceId | 'all';

export function JobsScreen({ navigation }: DriverTabScreenProps<'DriverJobs'>) {
  const { driver, online, responses } = useDriverApp();
  const [filter, setFilter] = useState<Filter>('all');

  const filters: Option<Filter>[] = [
    { id: 'all', label: 'All' },
    ...SERVICES.filter(service => driver.services.includes(service.id)),
  ];
  const jobs = inboxJobs(driver.jobs, {
    online,
    services: driver.services,
    responses,
  }).filter(job => filter === 'all' || job.service === filter);

  const toRespond = jobs.filter(
    job => job.kind !== 'scheduled' && !responses[job.id],
  );
  const upcoming = jobs.filter(job => !toRespond.includes(job));

  const renderJobs = (list: Job[]) =>
    list.map(job => (
      <JobCard
        key={job.id}
        job={job}
        response={responses[job.id]}
        onPress={() => navigation.navigate('JobDetail', { jobId: job.id })}
      />
    ));

  return (
    <Screen>
      <AuthHeading
        title="Jobs"
        subtitle="Requests and assignments for your approved services"
      />
      {!online ? (
        <Notice>
          You are offline. Go online from Home to see nearby taxi requests.
        </Notice>
      ) : null}
      <ChoiceGroup
        label="Service"
        options={filters}
        selected={[filter]}
        onSelect={setFilter}
      />

      {jobs.length === 0 ? (
        <Text style={styles.empty}>No jobs for this service right now.</Text>
      ) : null}
      {toRespond.length > 0 ? (
        <>
          <SectionTitle
            title="Needs your response"
            description="Respond before the timer runs out or operations reassigns the job."
          />
          {renderJobs(toRespond)}
        </>
      ) : null}
      {upcoming.length > 0 ? (
        <>
          <SectionTitle title="Upcoming and sent" />
          {renderJobs(upcoming)}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 14,
    color: colors.textMuted,
  },
});
