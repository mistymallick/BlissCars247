import { formatPkMobile, normalizePkMobile } from '../src/utils/phone';

test.each([
  ['03001234567', '3001234567'],
  ['0300 1234567', '3001234567'],
  ['3001234567', '3001234567'],
  ['+92 300 1234567', '3001234567'],
  ['923001234567', '3001234567'],
])('normalizePkMobile accepts %s', (input, expected) => {
  expect(normalizePkMobile(input)).toBe(expected);
});

test.each(['', '0300123456', '030012345678', '04001234567', '1234567890'])(
  'normalizePkMobile rejects "%s"',
  input => {
    expect(normalizePkMobile(input)).toBeNull();
  },
);

test('formatPkMobile adds the country code', () => {
  expect(formatPkMobile('3001234567')).toBe('+92 300 1234567');
});
