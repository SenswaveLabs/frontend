import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/card';
import { Metadata } from 'next';
import { PageHeader } from '@/components/patterns/page-header';

export const metadata: Metadata = {
  title: 'Settings',
};

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Settings"
        description="Configure your personal and application options."
      />
      <Card>
        <CardHeader>
          <CardTitle>User Preferences</CardTitle>
          <CardDescription>Manage user settings, notification rules, and app behavior.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Settings configuration options will appear here.
        </CardContent>
      </Card>
    </div>
  );
}
