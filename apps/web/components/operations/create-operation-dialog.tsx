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
      <DialogContent size="lg">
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
