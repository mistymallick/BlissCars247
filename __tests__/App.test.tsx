/**
 * @format
 */

import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';
import { requiredDocuments } from '../src/config/driverRegistration';
import { autocompletePlaces, drivingRoute } from '../src/services/googleMaps';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('../src/utils/pickImage', () => ({
  pickImage: jest.fn(async () => ({ uri: 'file://document.jpg' })),
}));

// Native maps become plain views; Google web calls return canned results.
jest.mock('react-native-maps', () => {
  const { createElement, forwardRef } = require('react');
  const { View } = require('react-native');
  const mock = (testID: string) => (props: object) =>
    createElement(View, { ...props, testID });
  return {
    __esModule: true,
    default: forwardRef((props: object, _ref: unknown) =>
      createElement(View, { ...props, testID: 'map' }),
    ),
    Marker: mock('mapMarker'),
    Polyline: mock('mapRoute'),
    PROVIDER_GOOGLE: 'google',
  };
});

jest.mock('../src/services/googleMaps', () => ({
  newSessionToken: () => 'test-session',
  autocompletePlaces: jest.fn(async () => [
    {
      placeId: 'lalkurti',
      title: 'Lalkurti',
      subtitle: 'Rawalpindi, Pakistan',
      description: 'Lalkurti, Rawalpindi, Pakistan',
    },
  ]),
  placeDetails: jest.fn(async () => ({
    placeId: 'lalkurti',
    name: 'Lalkurti',
    address: 'Lalkurti, Rawalpindi, Pakistan',
    location: { latitude: 33.5802222, longitude: 73.0567611 },
  })),
  drivingRoute: jest.fn(async () => ({
    points: [
      { latitude: 33.5802, longitude: 73.0568 },
      { latitude: 33.7116, longitude: 73.0398 },
    ],
    distance: '16.6 km',
    duration: '27 mins',
    distanceMeters: 16600,
    durationSeconds: 1620,
  })),
}));

// The native picker becomes a plain view the tests can drive.
jest.mock('@react-native-community/datetimepicker', () => {
  const { createElement } = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props: object) =>
      createElement(View, { ...props, testID: 'datePicker' }),
    DateTimePickerAndroid: { open: jest.fn(), dismiss: jest.fn() },
  };
});

type Renderer = ReactTestRenderer.ReactTestRenderer;

const texts = (app: Renderer) => JSON.stringify(app.toJSON());

// Earlier stack screens stay mounted, so these act on the topmost match.
const press = async (app: Renderer, label: string) => {
  const target = app.root
    .findAll(
      node =>
        typeof node.props.onPress === 'function' &&
        !node.props.disabled &&
        node.findAll(child => child.props.children === label).length > 0 &&
        node.findAll(
          child => child !== node && typeof child.props.onPress === 'function',
        ).length === 0,
    )
    .pop()!;
  await act(async () => {
    target.props.onPress();
  });
};

const tap = async (app: Renderer, accessibilityLabel: string) => {
  const target = app.root
    .findAll(
      node =>
        node.props.accessibilityLabel === accessibilityLabel &&
        typeof node.props.onPress === 'function',
    )
    .pop()!;
  await act(async () => {
    target.props.onPress();
  });
};

const type = async (app: Renderer, label: string, value: string) => {
  const input = app.root
    .findAll(
      node =>
        node.props.accessibilityLabel === label &&
        typeof node.props.onChangeText === 'function',
    )
    .pop()!;
  await act(async () => {
    input.props.onChangeText(value);
  });
};

const toggle = async (app: Renderer, label: string, value: boolean) => {
  const control = app.root
    .findAll(
      node =>
        node.props.accessibilityLabel === label &&
        typeof node.props.onValueChange === 'function',
    )
    .pop()!;
  await act(async () => {
    control.props.onValueChange(value);
  });
};

// Opens a date field, turns the picker to the date and confirms with Done.
const pickDate = async (app: Renderer, label: string, date: Date) => {
  await tap(app, label);
  const picker = app.root
    .findAll(
      node =>
        node.props.testID === 'datePicker' &&
        typeof node.props.onValueChange === 'function',
    )
    .pop()!;
  await act(async () => {
    picker.props.onValueChange(
      { nativeEvent: { timestamp: date.getTime(), utcOffset: 0 } },
      date,
    );
  });
  await press(app, 'Done');
};

// Lets debounced work such as place searches run.
const wait = (ms: number) =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, ms));
  });

const yearsFromNow = (years: number) => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + years);
  return date;
};

let mounted: Renderer | undefined;

const render = async () => {
  let app!: Renderer;
  await act(async () => {
    app = ReactTestRenderer.create(<App />);
  });
  mounted = app;
  return app;
};

afterEach(async () => {
  await act(async () => {
    mounted?.unmount();
  });
  mounted = undefined;
  jest.clearAllMocks();
});

test('starts on the welcome screen with both roles', async () => {
  const app = await render();
  expect(texts(app)).toContain('How will you use Blisscars247?');
  expect(texts(app)).toContain('Passenger');
  expect(texts(app)).toContain('Driver');
});

test('passenger can log in and lands on the passenger home', async () => {
  const app = await render();
  await press(app, 'Log in');
  expect(texts(app)).toContain('Welcome back');
  // The country code sits beside the number, without the country name.
  expect(texts(app)).toContain('"value":"+92"');
  expect(texts(app)).not.toContain('Pakistan');

  await press(app, 'Continue');
  expect(texts(app)).toContain('Enter a valid Pakistani mobile number');

  await type(app, 'Mobile number', '0300 1234567');
  await press(app, 'Continue');
  expect(texts(app)).toContain('Verify your number');

  const code = app.root.find(node => node.props.maxLength === 6);
  await act(async () => {
    code.props.onChangeText('123456');
  });
  await press(app, 'Verify');
  expect(texts(app)).toContain('Where to?');
  expect(texts(app)).toContain('Services');
  // Tab bar icons are drawn as SVG.
  expect(texts(app)).toContain('RNSVGSvgView');
});

test('driver signs up, completes registration and awaits verification', async () => {
  const app = await render();
  await press(app, 'Driver');
  await press(app, 'Create account');
  expect(texts(app)).toContain('Drive with Bliss');
  expect(texts(app)).toContain('Verification is required before going online');

  await press(app, 'Continue');
  expect(texts(app)).toContain('Enter your full name.');
  expect(texts(app)).toContain('Please accept to continue.');

  await type(app, 'Full name', 'Ali Khan');
  await type(app, 'Mobile number', '03001234567');
  await press(app, 'I accept the Driver Agreement, Terms and Privacy Policy.');
  await press(app, 'Continue');
  expect(texts(app)).toContain('Verify your number');

  const code = app.root.find(node => node.props.maxLength === 6);
  await act(async () => {
    code.props.onChangeText('123456');
  });
  await press(app, 'Verify');

  // Step 1: personal details, with the name carried over from sign-up.
  expect(texts(app)).toContain('Driver details');
  expect(texts(app)).toContain('Ali Khan');
  await press(app, 'Continue');
  expect(texts(app)).toContain('Enter your 13-digit CNIC number.');
  expect(texts(app)).toContain('Choose your date of birth.');
  await type(app, 'CNIC number', '35202-1234567-1');
  await pickDate(app, 'Date of birth', new Date(1990, 5, 15));
  expect(texts(app)).toContain('15 Jun 1990');
  expect(texts(app)).not.toContain('Choose your date of birth.');
  // Address: pick the area from Google suggestions, then add the house.
  await type(app, 'Current address', 'Lalkur');
  await wait(400);
  expect(autocompletePlaces).toHaveBeenCalledWith('Lalkur', 'test-session');
  expect(texts(app)).toContain('Powered by Google');
  await tap(app, 'Lalkurti, Rawalpindi, Pakistan');
  expect(texts(app)).not.toContain('Powered by Google');
  await type(
    app,
    'Current address',
    'House 12, Street 4, Lalkurti, Rawalpindi, Pakistan',
  );
  await wait(400);
  expect(autocompletePlaces).toHaveBeenCalledTimes(1);
  expect(texts(app)).not.toContain('Powered by Google');
  await type(app, 'Emergency contact name', 'Sara Khan');
  await type(app, 'Emergency contact mobile', '0301 1234567');
  await press(
    app,
    'I consent to Blisscars247 verifying my CNIC, licence and police record.',
  );
  await press(app, 'Continue');

  // Step 2: licence and work.
  expect(texts(app)).toContain('Licence and work');
  await press(app, 'Continue');
  expect(texts(app)).toContain('Choose at least one service.');
  await type(app, 'Driving licence number', 'RWP-123456');
  await tap(app, 'Licence category: LTV');
  await pickDate(app, 'Licence expiry date', yearsFromNow(3));
  await tap(app, 'Services: Everyday Taxi');
  await tap(app, 'Services: School Run');
  await tap(app, 'Districts: Islamabad (ICT)');
  await tap(app, 'Districts: Rawalpindi');
  await press(app, 'Continue');

  // Step 3: references and payout.
  expect(texts(app)).toContain('References and payout');
  await type(app, 'Reference 1 name', 'Hamza Raza');
  await type(app, 'Reference 1 mobile', '03021234567');
  await type(app, 'Reference 2 name', 'Ahmed Khan');
  await type(app, 'Reference 2 mobile', '03021234567');
  await tap(app, 'Payout method: Bank account');
  await type(app, 'Account holder name', 'Ali Khan');
  await type(app, 'IBAN', 'PK36 SCBL 0000 0011 2345 6702');
  await press(app, 'Continue');
  expect(texts(app)).toContain('Give two different references.');
  await type(app, 'Reference 2 mobile', '03031234567');
  await press(app, 'Continue');

  // Step 4: own vehicle, registered to someone else, with CNG.
  expect(texts(app)).toContain('Tell us about the car you will drive');
  await tap(app, 'Will you bring your own vehicle?: No');
  expect(texts(app)).toContain('No vehicle papers are needed.');
  await tap(app, 'Will you bring your own vehicle?: Yes');
  await type(app, 'Make and model', 'Toyota Corolla');
  await type(app, 'Model year', '2019');
  await type(app, 'Registration number', 'ABC-123');
  await type(app, 'Colour', 'White');
  await tap(app, 'Is the vehicle registered in your name?: No');
  await tap(app, 'Is a CNG cylinder fitted?: Yes');
  await press(app, 'Continue');

  // Step 5: every document that those answers require.
  expect(texts(app)).toContain('Required documents');
  await press(app, 'Submit for verification');
  expect(texts(app)).toContain('Add a photo of this document.');
  expect(texts(app)).toContain('Choose a date.');
  expect(texts(app)).toContain('Please confirm to submit.');

  const documents = requiredDocuments({
    ownsVehicle: true,
    vehicleInOwnName: false,
    cngFitted: true,
    districts: ['ict', 'rawalpindi'],
  }).flatMap(group => group.documents);
  expect(documents).toHaveLength(21);
  for (const spec of documents) {
    await tap(app, `Upload ${spec.label}`);
    if (spec.expires) {
      await pickDate(app, `${spec.label} valid until`, yearsFromNow(1));
    }
  }
  expect(texts(app)).not.toContain('Add a photo of this document.');
  expect(texts(app)).not.toContain('Choose a date.');
  await press(
    app,
    'I confirm these details and documents are genuine and belong to me.',
  );
  await press(app, 'Submit for verification');

  expect(texts(app)).toContain('Verification status');
  expect(texts(app)).toContain('Safety training');
  expect(texts(app)).not.toContain('Required documents');

  await press(app, 'Sign out');
  expect(texts(app)).toContain('How will you use Blisscars247?');
}, 60000);

test('a returning driver lands on the dashboard and works through the driver app', async () => {
  const app = await render();
  await press(app, 'Driver');
  await press(app, 'Log in');
  await type(app, 'Mobile number', '0300 1234567');
  await press(app, 'Continue');
  const code = app.root.find(node => node.props.maxLength === 6);
  await act(async () => {
    code.props.onChangeText('123456');
  });
  await press(app, 'Verify');

  // Dashboard: online status, today, renewals, bonus, scorecard and payout.
  expect(texts(app)).toContain('Assalam-o-Alaikum, ');
  expect(texts(app)).not.toContain('Driver details');
  expect(texts(app)).toContain('Needs attention');
  expect(texts(app)).toContain('Vehicle insurance');
  expect(texts(app)).toContain('Weekly bonus');
  expect(texts(app)).toContain('Commission step');
  expect(texts(app)).toContain('Regular · 72% share');
  expect(texts(app)).toContain('Lalkurti to Roots College');

  await toggle(app, 'Online', false);
  expect(texts(app)).toContain(
    'Go online to receive taxi requests. Scheduled jobs stay in your inbox.',
  );

  // Offline: the inbox keeps scheduled work but hides taxi requests.
  await press(app, 'Jobs');
  expect(texts(app)).toContain('You are offline.');
  expect(texts(app)).not.toContain('Lalkurti to F-8 Islamabad');
  expect(texts(app)).not.toContain('Acme Ltd.');

  await press(app, 'Home');
  await toggle(app, 'Online', true);
  await press(app, 'Jobs');
  expect(texts(app)).toContain('Lalkurti to F-8 Islamabad');

  // Taxi offer: a counter outside the admin limits is rejected.
  await tap(app, 'Everyday Taxi: Lalkurti to F-8 Islamabad');
  expect(texts(app)).toContain('New taxi request');
  expect(texts(app)).toContain('Respond in 0:45');
  // Google map with both pins and the driving route between them.
  expect(texts(app)).toContain('Map of Pickup: Lalkurti, Drop-off: F-8 Markaz');
  expect(drivingRoute).toHaveBeenCalledWith(
    { latitude: 33.5802222, longitude: 73.0567611 },
    { latitude: 33.7115769, longitude: 73.0397898 },
  );
  expect(texts(app)).toContain('"testID":"mapRoute"');
  await press(app, 'Counter');
  await type(app, 'Your fare (PKR)', '1200');
  await press(app, 'Send counteroffer');
  expect(texts(app)).toContain('Offer between PKR 1,250 and PKR 1,750.');
  await type(app, 'Your fare (PKR)', '1550');
  await press(app, 'Send counteroffer');
  expect(texts(app)).toContain('Counter PKR 1,550 sent · waiting for rider');
  await tap(app, 'Go back');

  // Assignment: accepting moves it out of "Needs your response".
  await tap(app, 'Wedding: Baraat · Blue Lagoon');
  expect(texts(app)).toContain('Black suit');
  await press(app, 'Accept assignment');
  expect(texts(app)).toContain('Accepted');
  await tap(app, 'Go back');

  await press(app, 'Earnings');
  expect(texts(app)).toContain("This week's statement");
  expect(texts(app)).toContain('PKR 18,300');
  expect(texts(app)).toContain('-PKR 650');
  expect(texts(app)).toContain('Commission ladder');

  await press(app, 'Profile');
  expect(texts(app)).toContain('Ali Khan');

  await tap(app, 'Performance scorecard');
  expect(texts(app)).toContain('Your performance');
  expect(texts(app)).toContain('92.9%');
  expect(texts(app)).toContain('Close');
  expect(texts(app)).toContain('Previous months');
  await tap(app, 'Go back');

  await tap(app, 'Document reminders');
  await tap(app, 'Upload renewal for Vehicle insurance');
  expect(texts(app)).toContain('Under review');
  await tap(app, 'Go back');

  await tap(app, 'Warnings and appeals');
  expect(texts(app)).toContain('No active suspension');
  await tap(app, 'Appeal this warning');
  await press(app, 'Submit appeal');
  expect(texts(app)).toContain('Explain what happened in a sentence or two.');
  await type(
    app,
    'Appeal message',
    'Road closure on Murree Road; I messaged the passenger at 8:55.',
  );
  await press(app, 'Submit appeal');
  expect(texts(app)).toContain('Appeal under review');
  await tap(app, 'Go back');

  await tap(app, 'Code of conduct');
  expect(texts(app)).toContain('Respect for passengers');
  await tap(app, 'Go back');

  await press(app, 'Sign out');
  expect(texts(app)).toContain('How will you use Blisscars247?');
}, 60000);

const daysFromNow = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

test('a passenger books a taxi, requests a rental quote and contacts support', async () => {
  const app = await render();
  await press(app, 'Log in');
  await type(app, 'Mobile number', '0300 7654321');
  await press(app, 'Continue');
  const code = app.root.find(node => node.props.maxLength === 6);
  await act(async () => {
    code.props.onChangeText('123456');
  });
  await press(app, 'Verify');

  // Home: search, services and what is coming up.
  expect(texts(app)).toContain('Assalam-o-Alaikum, ');
  expect(texts(app)).toContain('Where to?');
  for (const service of ['Everyday Taxi', 'Car Rental', 'School Run']) {
    expect(texts(app)).toContain(service);
  }
  expect(texts(app)).toContain('Coming up');

  await press(app, 'Bookings');
  expect(texts(app)).toContain('My bookings');
  expect(texts(app)).toContain('Baraat · Blue Lagoon · 5 vehicles');
  expect(texts(app)).not.toContain('Lalkurti to Centaurus Mall');
  await tap(app, 'Show: Past');
  expect(texts(app)).toContain('Lalkurti to Centaurus Mall');

  // Taxi: pickup from Google suggestions, destination from a saved place.
  await press(app, 'Home');
  await tap(app, 'Where to?');
  expect(texts(app)).toContain('Plan your ride');
  await type(app, 'Pickup', 'Lalkur');
  await wait(400);
  await tap(app, 'Lalkurti, Rawalpindi, Pakistan');
  // The destination chips come after the pickup chips, so this is Work.
  await tap(app, 'Work');
  expect(texts(app)).toContain('Blue Area, Islamabad');
  expect(texts(app)).toContain(' by road');
  expect(drivingRoute).toHaveBeenCalledWith(
    { latitude: 33.5802222, longitude: 73.0567611 },
    { latitude: 33.7181584, longitude: 73.071358 },
  );
  await press(app, 'Continue');

  // Offer: the fare scale suggests a fare per category; the offer stays in range.
  expect(texts(app)).toContain('Offer your fare');
  expect(texts(app)).toContain('Request taxi · PKR 1,380');
  expect(texts(app)).toContain('PKR 1,750');
  await tap(app, 'Comfort, 4 seats');
  expect(texts(app)).toContain('Request taxi · PKR 1,750');
  await tap(app, 'Economy, 4 seats');
  await tap(app, 'Lower offer');
  expect(texts(app)).toContain('Request taxi · PKR 1,280');
  await press(app, 'Use suggested fare');
  await tap(app, 'Raise offer');
  expect(texts(app)).toContain('Request taxi · PKR 1,480');
  await tap(app, 'Payment: JazzCash');
  await press(app, 'Request taxi · PKR 1,480');

  // Matching: driver replies arrive and the rider picks one.
  expect(texts(app)).toContain('Finding drivers');
  expect(texts(app)).toContain('Waiting for replies');
  // Each reply schedules the next, so let them arrive one at a time.
  for (let reply = 0; reply < 3; reply++) {
    await wait(1000);
  }
  expect(texts(app)).toContain('3 offers');
  expect(texts(app)).toContain('Counteroffer');
  await tap(app, 'Choose Sara Malik');

  expect(texts(app)).toContain('Driver on the way');
  expect(texts(app)).toContain('Sara Malik arrives in about 6 min');
  expect(texts(app)).toContain('PKR 1,530');
  expect(texts(app)).toContain('JazzCash');
  expect(texts(app)).toMatch(/Trip PIN \d{4}/);
  await press(app, 'Back to home');
  expect(texts(app)).toContain('Your ride');
  expect(texts(app)).toContain('Lalkurti to Blue Area');

  // Rental: required answers, then a return date after the start.
  await tap(app, 'Car Rental');
  expect(texts(app)).toContain('How it works');
  await press(app, 'Request quote');
  expect(texts(app)).toContain('Some answers need attention above.');
  await tap(app, 'How will you travel?: Self-drive');
  await tap(app, 'Vehicle category: Sedan');
  await pickDate(app, 'Start date', daysFromNow(5));
  await pickDate(app, 'Return date', daysFromNow(3));
  await type(app, 'Pickup or delivery area', 'Saddar, Rawalpindi');
  await press(app, 'Request quote');
  expect(texts(app)).toContain(
    'The return date must be on or after the start date.',
  );
  await pickDate(app, 'Return date', daysFromNow(7));
  await press(app, 'Request quote');
  expect(texts(app)).toContain('Request sent');
  await press(app, 'View my bookings');
  expect(texts(app)).toContain('Sedan · Self-drive');
  expect(texts(app)).toContain('Quote requested');

  // Wallet: the default payment method carries to the profile.
  await press(app, 'Wallet');
  expect(texts(app)).toContain('Recent activity');
  await press(app, 'Easypaisa');
  await press(app, 'Profile');
  expect(texts(app)).toContain('Saved places');
  expect(texts(app)).toContain('Easypaisa');

  // Support: a lost-item case from Help and safety.
  await tap(app, 'Help and safety');
  expect(texts(app)).toContain('Emergency SOS');
  await tap(app, 'Lost and found');
  expect(texts(app)).toContain('Contact support');
  await press(app, 'Send request');
  expect(texts(app)).toContain('Tell us a little more, at least a sentence.');
  await type(app, 'Message', 'Left a black umbrella on the back seat.');
  await press(app, 'Send request');
  expect(texts(app)).toMatch(/Case BC-\d+/);
  await press(app, 'Done');
  expect(texts(app)).toContain('Your cases');
  expect(texts(app)).toContain('Lost item');
  await tap(app, 'Go back');

  await press(app, 'Sign out');
  expect(texts(app)).toContain('How will you use Blisscars247?');
}, 90000);
