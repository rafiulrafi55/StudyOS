import { getGreeting } from '../src/components/AppHeader';

test.each([
  [5, 'Good night'],
  [6, 'Good morning'],
  [11, 'Good morning'],
  [12, 'Good noon'],
  [14, 'Good noon'],
  [15, 'Good afternoon'],
  [17, 'Good afternoon'],
  [18, 'Good evening'],
  [20, 'Good evening'],
  [21, 'Good night'],
])('uses the correct greeting at %i:00', (hour, greeting) => {
  expect(getGreeting(new Date(2027, 0, 1, hour))).toBe(greeting);
});
