/**
 * @format
 */

import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

type Renderer = ReactTestRenderer.ReactTestRenderer;

const texts = (app: Renderer) => JSON.stringify(app.toJSON());

const press = async (app: Renderer, label: string) => {
  const target = app.root.find(
    node =>
      typeof node.props.onPress === 'function' &&
      !node.props.disabled &&
      node.findAll(child => child.props.children === label).length > 0 &&
      node.findAll(
        child => child !== node && typeof child.props.onPress === 'function',
      ).length === 0,
  );
  await act(async () => {
    target.props.onPress();
  });
};

const type = async (app: Renderer, label: string, value: string) => {
  const input = app.root.find(
    node =>
      node.props.accessibilityLabel === label &&
      typeof node.props.onChangeText === 'function',
  );
  await act(async () => {
    input.props.onChangeText(value);
  });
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
  expect(texts(app)).toContain('Passenger home');
});

test('driver can sign up and lands on the driver home', async () => {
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
  expect(texts(app)).toContain('Driver home');
  expect(texts(app)).toContain('Ali Khan');

  await press(app, 'Sign out');
  expect(texts(app)).toContain('How will you use Blisscars247?');
});
