import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TextInput } from 'react-native';
import { getAuth, sendPasswordResetEmail } from '@react-native-firebase/auth';
import { AuthProvider } from '../src/components/AuthProvider';
import { AuthScreen } from '../src/components/AuthScreen';

jest.mock('@react-native-firebase/auth', () => ({
  createUserWithEmailAndPassword: jest.fn(),
  GithubAuthProvider: { credential: jest.fn() },
  getAuth: jest.fn(() => ({})),
  onAuthStateChanged: jest.fn((_auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  sendPasswordResetEmail: jest.fn(),
  signInWithCredential: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  updateProfile: jest.fn(),
}));

test('sends a password reset email to the trimmed login email', async () => {
  jest.mocked(sendPasswordResetEmail).mockResolvedValueOnce();
  let renderer: ReturnType<typeof ReactTestRenderer.create> | undefined;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <AuthProvider>
        <AuthScreen />
      </AuthProvider>,
    );
  });

  const emailInput = renderer!.root.findAllByType(TextInput)
    .find(input => input.props.placeholder === 'you@example.com');

  expect(emailInput).toBeDefined();

  await ReactTestRenderer.act(() => {
    emailInput!.props.onChangeText('  learner@example.com  ');
  });

  const forgotPasswordButton = renderer!.root
    .findAllByProps({ accessibilityLabel: 'Send password reset email' })[0];
  expect(forgotPasswordButton).toBeDefined();

  await ReactTestRenderer.act(async () => {
    await forgotPasswordButton!.props.onPress();
  });

  expect(sendPasswordResetEmail).toHaveBeenCalledWith(
    expect.anything(),
    'learner@example.com',
  );
  expect(getAuth).toHaveBeenCalled();
  expect(
    renderer!.root.findAllByProps({ accessibilityLabel: 'Dismiss message' }).length,
  ).toBeGreaterThan(0);
});
