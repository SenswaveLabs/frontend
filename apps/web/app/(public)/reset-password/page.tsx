import { Metadata } from 'next';
import { ResetPasswordForm } from '@/components/reset-password/reset-password-form';

export const metadata: Metadata = {
  title: 'Reset Password',
};

export default function ResetPassword() {
  return (
    <div className="relative overflow-hidden w-full min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <h1 className="sr-only">Set a new Senswave password</h1>
        <ResetPasswordForm />
      </div>
    </div>
  );
}
