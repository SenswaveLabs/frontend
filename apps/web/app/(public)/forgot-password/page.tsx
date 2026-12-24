import { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/forgot-password/forgot-password-form';

export const metadata: Metadata = {
  title: 'Forgot Password',
};

export default function ForgotPassword() {
  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <h1 className="sr-only">Request a Senswave password reset</h1>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
