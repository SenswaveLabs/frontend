'use client';

import { MarkdownRenderer } from '@workspace/components/markdown';
import { Button } from '@workspace/ui/button';
import { Checkbox } from '@workspace/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog';
import { Field, FieldGroup, FieldLabel } from '@workspace/ui/components/field';
import { ScrollArea } from '@workspace/ui/components/scroll-area';
import { Spinner } from '@workspace/ui/components/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@workspace/ui/components/tabs';
import { useState } from 'react';
import { toast } from 'sonner';
import { useAcceptConsents, useLegalDocuments } from '@/hooks/api/use-legal';
import { handleApiError } from '@/lib/api/handle-api-error';
import { useConsentStore } from '@/stores/consent';

export function ConsentsModal() {
  const isConsentRequired = useConsentStore((state) => state.isConsentRequired);
  const [termsChecked, setTermsChecked] = useState(false);
  const [privacyChecked, setPrivacyChecked] = useState(false);

  const { privacyPolicy, terms, isLoading } = useLegalDocuments();
  const { acceptConsents, isSubmitting } = useAcceptConsents();

  const allChecked = termsChecked && privacyChecked;

  async function handleAccept() {
    if (!privacyPolicy || !terms) {
      toast.error('Legal documents are not available yet. Please try again.');
      return;
    }

    try {
      await acceptConsents({
        termsAndConditionsId: terms.id,
        privacyPolicyId: privacyPolicy.id,
      });
      toast.success('Consents accepted successfully.');
    } catch (err) {
      handleApiError(err, 'Failed to accept consents. Please try again.');
    }
  }

  return (
    <Dialog
      open={isConsentRequired}
      onOpenChange={() => {
        return undefined;
      }}
      disablePointerDismissal
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[85vh] w-[calc(100%-3rem)] flex-col sm:max-w-3xl"
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>Terms & Privacy Consents Required</DialogTitle>
          <DialogDescription>
            Please review and accept the latest version of the Terms &amp; Conditions and Privacy Policy before
            continuing.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          defaultValue="terms"
          className="flex min-h-0 flex-1 flex-col"
        >
          <TabsList className="grid w-full shrink-0 grid-cols-2">
            <TabsTrigger value="terms">Terms &amp; Conditions</TabsTrigger>
            <TabsTrigger value="privacy">Privacy Policy</TabsTrigger>
          </TabsList>

          <TabsContent
            value="terms"
            className="mt-3 flex-1 min-h-0"
          >
            <ScrollArea className="h-[45vh] sm:h-[50vh] rounded-md border">
              <div className="p-4 sm:p-6">
                {isLoading ? (
                  <p className="text-sm text-muted-foreground">Loading legal documents…</p>
                ) : (
                  <MarkdownRenderer content={terms?.content ?? ''} />
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent
            value="privacy"
            className="mt-3 flex-1 min-h-0"
          >
            <ScrollArea className="h-[45vh] sm:h-[50vh] rounded-md border">
              <div className="p-4 sm:p-6">
                {isLoading ? (
                  <p className="text-sm text-muted-foreground">Loading legal documents…</p>
                ) : (
                  <MarkdownRenderer content={privacyPolicy?.content ?? ''} />
                )}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <FieldGroup className="gap-3 shrink-0">
          <Field
            orientation="horizontal"
            data-disabled={isSubmitting}
          >
            <Checkbox
              id="consents-terms"
              checked={termsChecked}
              onCheckedChange={(checked) => setTermsChecked(checked === true)}
              disabled={isSubmitting}
            />
            <FieldLabel htmlFor="consents-terms">
              I accept the Terms &amp; Conditions (version {terms?.version ?? '…'})
            </FieldLabel>
          </Field>

          <Field
            orientation="horizontal"
            data-disabled={isSubmitting}
          >
            <Checkbox
              id="consents-privacy"
              checked={privacyChecked}
              onCheckedChange={(checked) => setPrivacyChecked(checked === true)}
              disabled={isSubmitting}
            />
            <FieldLabel htmlFor="consents-privacy">
              I accept the Privacy Policy (version {privacyPolicy?.version ?? '…'})
            </FieldLabel>
          </Field>
        </FieldGroup>

        <DialogFooter className="shrink-0">
          <Button
            type="button"
            onClick={handleAccept}
            disabled={isSubmitting || !allChecked || isLoading}
            className="w-full sm:w-auto"
          >
            {isSubmitting && <Spinner />}
            Accept and continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
