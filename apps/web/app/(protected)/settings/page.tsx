import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/card';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Settings',
};

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">Configure your personal and application options.</p>
      </div>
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
