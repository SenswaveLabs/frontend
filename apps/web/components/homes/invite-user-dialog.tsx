'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Badge } from '@workspace/ui/badge';
import { Button } from '@workspace/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/select';
import { Spinner } from '@workspace/ui/spinner';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useCreateHomeSharing } from '@/hooks/api/use-home-sharings';
import { handleApiError } from '@/lib/api/handle-api-error';
import {
  CreateHomeSharingResponse,
  createHomeSharingRequestSchema,
  HomeSharingType,
} from '@/lib/schemas/home-sharings';

interface InviteUserDialogProps {
  homeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

type InviteUserFormInput = z.input<typeof createHomeSharingRequestSchema>;

export function InviteUserDialog({ homeId, open, onOpenChange, onSuccess }: InviteUserDialogProps) {
  const { createSharing, isCreating } = useCreateHomeSharing();
  const [createdResult, setCreatedResult] = useState<{
    code: string;
    friendEmail: string;
    sharingType: HomeSharingType;
    expiresAtUtc: string;
  } | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const form = useForm<InviteUserFormInput>({
    resolver: zodResolver(createHomeSharingRequestSchema),
    defaultValues: {
      homeId,
      friendEmail: '',
      sharingType: 'Display',
    },
  });

  const handleReset = () => {
    form.reset({
      homeId,
      friendEmail: '',
      sharingType: 'Display',
    });
    setCreatedResult(null);
    setIsCopied(false);
  };

  async function onSubmit(values: InviteUserFormInput) {
    try {
      const res: CreateHomeSharingResponse = await createSharing({
        homeId,
        friendEmail: values.friendEmail,
        sharingType: values.sharingType as HomeSharingType,
      });

      setCreatedResult({
        code: res.password,
        friendEmail: values.friendEmail,
        sharingType: values.sharingType as HomeSharingType,
        expiresAtUtc: res.expiresAtUtc,
      });
      toast.success('Invitation created!');
      onSuccess?.();
    } catch (err) {
      handleApiError(err, 'Failed to create invitation.');
    }
  }

  const handleCopyCode = async () => {
    if (!createdResult?.code) return;
    try {
      await navigator.clipboard.writeText(createdResult.code);
      setIsCopied(true);
      toast.success('Invitation code copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toast.error('Failed to copy code.');
    }
  };

  const formattedExpiration = createdResult?.expiresAtUtc
    ? new Date(createdResult.expiresAtUtc).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isCreating) {
          if (!nextOpen) {
            handleReset();
          }
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        {createdResult ? (
          <>
            <DialogHeader>
              <DialogTitle>Invitation Created</DialogTitle>
              <DialogDescription>
                Share this one-time code with <strong>{createdResult.friendEmail}</strong>. The code will expire at{' '}
                {formattedExpiration || '15 minutes'}.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              <div className="flex items-center justify-between text-sm border-b pb-2">
                <span className="text-muted-foreground">User</span>
                <span className="font-medium">{createdResult.friendEmail}</span>
              </div>
              <div className="flex items-center justify-between text-sm border-b pb-2">
                <span className="text-muted-foreground">Access Level</span>
                <Badge variant={createdResult.sharingType === 'Manage' ? 'secondary' : 'outline'}>
                  {createdResult.sharingType === 'Manage' ? 'Manager' : 'Display'}
                </Badge>
              </div>

              <div className="flex flex-col gap-2 items-center justify-center p-4 bg-muted/60 rounded-lg border border-dashed">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                  Invitation Code
                </span>
                <span className="font-mono text-3xl font-bold tracking-widest select-all">{createdResult.code}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={handleCopyCode}
                >
                  {isCopied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
                  {isCopied ? 'Copied' : 'Copy Code'}
                </Button>
              </div>
            </div>

            <DialogFooter className="mt-2">
              <Button
                type="button"
                onClick={() => {
                  handleReset();
                  onOpenChange(false);
                }}
              >
                Done
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Invite User</DialogTitle>
              <DialogDescription>
                Invite a user to access this home. An 8-character code valid for 15 minutes will be generated.
              </DialogDescription>
            </DialogHeader>

            <form
              id="invite-user-form"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <FieldGroup>
                <Controller
                  name="friendEmail"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="invite-friend-email">User Email</FieldLabel>
                      <Input
                        {...field}
                        id="invite-friend-email"
                        type="email"
                        aria-invalid={fieldState.invalid}
                        placeholder="user@example.com"
                        disabled={isCreating}
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="sharingType"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="invite-sharing-type">Access Level</FieldLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={isCreating}
                      >
                        <SelectTrigger id="invite-sharing-type">
                          <SelectValue placeholder="Select access level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="Display">Display — Can view devices and status</SelectItem>
                            <SelectItem value="Manage">Manage — Can view and manage devices & rooms</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </FieldGroup>
            </form>

            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="invite-user-form"
                disabled={isCreating}
              >
                {isCreating && <Spinner data-icon="inline-start" />}
                Generate Code
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
