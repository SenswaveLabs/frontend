import { z } from 'zod';
import type { OperationDetails } from '@/lib/schemas/operations';
import { type CreateWidgetRequest, createWidgetRequestSchema } from '@/lib/schemas/widgets';

const hexColorValueSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Choose a six-digit hexadecimal color.');

function addIssue(context: z.RefinementCtx, path: (string | number)[], message: string) {
  context.addIssue({ code: 'custom', path, message });
}

export function validateWidgetForOperation(request: CreateWidgetRequest, operation: OperationDetails) {
  return createWidgetRequestSchema
    .superRefine((value, context) => {
      if (value.operationId !== operation.id) {
        addIssue(context, ['operationId'], 'Widget must use the selected operation.');
        return;
      }

      if (value.type === 'Button') {
        const { value: buttonValue } = value.configuration;
        if (operation.type === 'Boolean' && typeof buttonValue !== 'boolean') {
          addIssue(context, ['configuration', 'value'], 'Boolean operations require a boolean value.');
        }
        if (operation.type === 'Number' && typeof buttonValue !== 'number') {
          addIssue(context, ['configuration', 'value'], 'Number operations require a numeric value.');
        }
        if (operation.type === 'Integer' && (!Number.isInteger(buttonValue) || typeof buttonValue !== 'number')) {
          addIssue(context, ['configuration', 'value'], 'Integer operations require a whole number.');
        }
        if (operation.type === 'Text' && typeof buttonValue !== 'string') {
          addIssue(context, ['configuration', 'value'], 'Text operations require text.');
        }
        if (
          operation.type === 'HexColor' &&
          (typeof buttonValue !== 'string' || !hexColorValueSchema.safeParse(buttonValue).success)
        ) {
          addIssue(context, ['configuration', 'value'], 'Hex color operations require a valid color.');
        }
        if (operation.type === 'Options') {
          const optionNames = new Set(operation.configuration.options.map((option) => option.name));
          if (typeof buttonValue !== 'string' || !optionNames.has(buttonValue)) {
            addIssue(context, ['configuration', 'value'], 'Choose a value defined by the operation.');
          }
        }
      }

      if (value.type === 'Radio') {
        if (operation.type !== 'Options') {
          addIssue(context, ['type'], 'Radio widgets require an Options operation.');
        } else {
          const optionNames = new Set(operation.configuration.options.map((option) => option.name));
          value.configuration.options.forEach((option, index) => {
            if (!optionNames.has(option.optionName)) {
              addIssue(context, ['configuration', 'options', index, 'optionName'], 'Choose an operation option.');
            }
          });
        }
      }

      if (value.type === 'Slider') {
        if (operation.type !== 'Number' && operation.type !== 'Integer') {
          addIssue(context, ['type'], 'Slider widgets require a numeric operation.');
        } else {
          const { min, max } = operation.configuration;
          if (operation.type === 'Integer' && !Number.isInteger(value.configuration.step)) {
            addIssue(context, ['configuration', 'step'], 'Integer operations require a whole-number step.');
          }
          if (min !== undefined && max !== undefined && value.configuration.step > max - min) {
            addIssue(context, ['configuration', 'step'], 'Step must fit within the operation range.');
          }
        }
      }

      if (value.type === 'Color' && operation.type !== 'HexColor') {
        addIssue(context, ['type'], 'Color widgets require a HexColor operation.');
      }
      if (value.type === 'Switch' && operation.type !== 'Boolean') {
        addIssue(context, ['type'], 'Switch widgets require a Boolean operation.');
      }
      if (value.type === 'Display' && !['Number', 'Integer', 'Text'].includes(operation.type)) {
        addIssue(context, ['type'], 'Display widgets require a numeric or text operation.');
      }
      if (value.type === 'TimeSeriesGraph' && !['Number', 'Integer'].includes(operation.type)) {
        addIssue(context, ['type'], 'Time series graphs require a numeric operation.');
      }
    })
    .safeParse(request);
}
