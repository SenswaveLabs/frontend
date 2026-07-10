'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@workspace/ui/dialog';
import { useState } from 'react';
import { OperationForm } from '@/components/operations/operation-form';

interface CreateOperationDialogProps {
  deviceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateOperationDialog({ deviceId, open, onOpenChange, onSuccess }: CreateOperationDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isSubmitting) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[calc(100svh-3rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Add Operation</DialogTitle>
          <DialogDescription>Define an MQTT-backed function for this device.</DialogDescription>
        </DialogHeader>
        <OperationForm
          deviceId={deviceId}
          showHeader={false}
          onPendingChange={setIsSubmitting}
          onCancel={() => onOpenChange(false)}
          onSuccess={() => {
            setIsSubmitting(false);
            onOpenChange(false);
            onSuccess?.();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
