import { Metadata } from 'next';
import { SignInForm } from '@/components/sign-in/sign-in-form';

export const metadata: Metadata = {
  title: 'Sign In',
};

export default function SignIn() {
  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <h1 className="sr-only">Sign in to Senswave</h1>
        <SignInForm />
      </div>
    </div>
  );
}
