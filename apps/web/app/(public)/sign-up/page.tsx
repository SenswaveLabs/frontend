import { Metadata } from 'next';
import { SignUpForm } from '@/components/sign-up/sign-up-form';

export const metadata: Metadata = {
  title: 'Sign Up',
};

export default function SignUp() {
  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <h1 className="sr-only">Create a Senswave account</h1>
        <SignUpForm />
      </div>
    </div>
  );
}
