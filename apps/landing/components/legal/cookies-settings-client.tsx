'use client';

import { Button } from '@workspace/ui/button';
import { useEffect, useState } from 'react';

interface CookieItem {
  name: string;
  description: string;
  type: string;
}

interface CookieSectionProps {
  title: string;
  description: string;
  cookies?: CookieItem[];
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}

function CookieSection({ title, description, cookies, checked, disabled = false, onChange }: CookieSectionProps) {
  return (
    <div className="p-6 rounded-2xl border border-border bg-card shadow-xs mb-6 hover:shadow-md hover:border-primary/10 transition-all duration-300">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        </div>
        <label className="relative flex items-center cursor-pointer select-none">
          <input
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(e) => onChange?.(e.target.checked)}
            className="w-5 h-5 rounded border-border text-primary focus:ring-primary focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer accent-primary"
          />
        </label>
      </div>

      {cookies && cookies.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border/60">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Cookies details</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border/40 text-muted-foreground font-semibold">
                  <th className="pb-2 pr-4">Name</th>
                  <th className="pb-2 pr-4">Type</th>
                  <th className="pb-2">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20 text-muted-foreground">
                {cookies.map((c) => (
                  <tr
                    key={c.name}
                    className="[&>td]:py-2"
                  >
                    <td className="font-mono text-primary pr-4">{c.name}</td>
                    <td className="pr-4">{c.type}</td>
                    <td>{c.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CookiesSettingsClient() {
  const [tracking, setTracking] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [social, setSocial] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const consentStr = localStorage.getItem('senswave-cookie-consent');
      if (consentStr) {
        const consent = JSON.parse(consentStr);
        setTracking(!!consent.tracking);
        setMarketing(!!consent.marketing);
        setSocial(!!consent.social);
      }
    } catch (e) {
      console.error('Failed to load cookie consent settings', e);
    }
  }, []);

  const handleSave = () => {
    try {
      const consent = { tracking, marketing, social };
      localStorage.setItem('senswave-cookie-consent', JSON.stringify(consent));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error('Failed to save cookie consent settings', e);
    }
  };

  return (
    <div className="mt-12 pt-8 border-t border-border">
      <h2 className="text-2xl font-bold tracking-tight text-foreground mb-4">Cookies Settings</h2>
      <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-8">
        Manage your cookie preferences below. You can choose to accept or decline different categories of cookies used
        on our website.
      </p>

      <CookieSection
        title="Necessary / Essential Cookies"
        description="These cookies are essential for the website to function properly. They enable basic functions like page navigation and access to secure areas of the website. The website cannot function properly without these cookies."
        cookies={[
          {
            name: 'nuxt-color-mode',
            description:
              "Stores the user's preferred color theme (such as light, dark mode or system) to ensure a consistent visual experience across visits.",
            type: 'Local Storage',
          },
        ]}
        checked={true}
        disabled={true}
      />

      <CookieSection
        title="Functionality Cookies"
        description="These cookies allow the website to remember choices you make, such as your language or region, to provide a more personalized experience."
        cookies={[
          {
            name: 'senswave-cookie-consent',
            description:
              "Stores the user's cookie consent preferences to remember their choices and apply them on future visits.",
            type: 'Local Storage',
          },
        ]}
        checked={true}
        disabled={true}
      />

      <CookieSection
        title="Tracking and Performance Cookies"
        description="These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously."
        checked={tracking}
        onChange={setTracking}
      />

      <CookieSection
        title="Targeting and Advertising Cookies"
        description="These cookies are used to deliver advertisements that are more relevant to you and your interests. They are also used to limit the number of times you see an advertisement and help measure the effectiveness of advertising campaigns."
        checked={marketing}
        onChange={setMarketing}
      />

      <CookieSection
        title="Social Media Cookies"
        description="These cookies are set by social media platforms when you share content from our website or interact with social media features. They may track your activity across other websites and build a profile of your interests."
        checked={social}
        onChange={setSocial}
      />

      <div className="flex items-center gap-4 mt-6">
        <Button
          onClick={handleSave}
          className="cursor-pointer font-semibold shadow-xs"
        >
          Save Cookie Settings
        </Button>
        {saved && (
          <span className="text-sm font-semibold text-emerald-500 animate-fade-in">Settings saved successfully!</span>
        )}
      </div>
    </div>
  );
}
