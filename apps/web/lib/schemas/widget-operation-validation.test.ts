import { describe, expect, it } from 'vitest';
import type { OperationDetails } from '@/lib/schemas/operations';
import { validateWidgetForOperation } from '@/lib/schemas/widget-operation-validation';

const optionsOperation: OperationDetails = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Mode',
  topic: 'home/mode',
  type: 'Options',
  configuration: {
    isJson: false,
    jsonNames: [],
    saveOnUserAction: true,
    options: [
      { name: 'eco', value: 'eco' },
      { name: 'boost', value: 'boost' },
    ],
  },
};

const booleanOperation: OperationDetails = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Power',
  topic: 'home/power',
  type: 'Boolean',
  configuration: {
    isJson: false,
    jsonNames: [],
    saveOnUserAction: true,
  },
};

const integerOperation: OperationDetails = {
  id: '33333333-3333-4333-8333-333333333333',
  name: 'Brightness',
  topic: 'home/brightness',
  type: 'Integer',
  configuration: {
    isJson: false,
    jsonNames: [],
    saveOnUserAction: true,
    min: 0,
    max: 100,
  },
};

const hexColorOperation: OperationDetails = {
  id: '44444444-4444-4444-8444-444444444444',
  name: 'Light Color',
  topic: 'home/color',
  type: 'HexColor',
  configuration: {
    isJson: false,
    jsonNames: [],
    saveOnUserAction: true,
  },
};

const textOperation: OperationDetails = {
  id: '55555555-5555-4555-8555-555555555555',
  name: 'Status Message',
  topic: 'home/status',
  type: 'Text',
  configuration: {
    isJson: false,
    jsonNames: [],
    saveOnUserAction: true,
  },
};

describe('widget-operation validation', () => {
  it('accepts a button and radio bound to operation option names', () => {
    expect(
      validateWidgetForOperation(
        { operationId: optionsOperation.id, name: 'Eco', type: 'Button', configuration: { value: 'eco' } },
        optionsOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        {
          operationId: optionsOperation.id,
          name: 'Mode selector',
          type: 'Radio',
          configuration: {
            options: [
              { optionName: 'eco', displayName: 'Eco', icon: 'circle' },
              { optionName: 'boost', displayName: 'Boost', icon: 'zap' },
            ],
          },
        },
        optionsOperation,
      ).success,
    ).toBe(true);
  });

  it('validates switch and button widgets for boolean operations', () => {
    expect(
      validateWidgetForOperation(
        { operationId: booleanOperation.id, name: 'Power Switch', type: 'Switch', configuration: {} },
        booleanOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        { operationId: booleanOperation.id, name: 'Turn On', type: 'Button', configuration: { value: true } },
        booleanOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        { operationId: booleanOperation.id, name: 'Wrong Switch', type: 'Slider', configuration: { step: 1 } },
        booleanOperation,
      ).success,
    ).toBe(false);
  });

  it('validates slider, display and graph widgets for integer and number operations', () => {
    expect(
      validateWidgetForOperation(
        { operationId: integerOperation.id, name: 'Brightness Slider', type: 'Slider', configuration: { step: 5 } },
        integerOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        { operationId: integerOperation.id, name: 'Brightness Level', type: 'Display', configuration: { unit: '%' } },
        integerOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        {
          operationId: integerOperation.id,
          name: 'History',
          type: 'TimeSeriesGraph',
          configuration: { displayUnit: '%', displayType: 'lines', initialNumberOfData: 50 },
        },
        integerOperation,
      ).success,
    ).toBe(true);

    // Rejects non-integer step for Integer operation
    expect(
      validateWidgetForOperation(
        { operationId: integerOperation.id, name: 'Invalid Slider', type: 'Slider', configuration: { step: 0.5 } },
        integerOperation,
      ).success,
    ).toBe(false);

    // Rejects step exceeding range
    expect(
      validateWidgetForOperation(
        { operationId: integerOperation.id, name: 'Too Big Step', type: 'Slider', configuration: { step: 150 } },
        integerOperation,
      ).success,
    ).toBe(false);
  });

  it('validates color widgets and hex buttons for HexColor operations', () => {
    expect(
      validateWidgetForOperation(
        { operationId: hexColorOperation.id, name: 'Color Picker', type: 'Color', configuration: {} },
        hexColorOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        { operationId: hexColorOperation.id, name: 'Set Red', type: 'Button', configuration: { value: '#ff0000' } },
        hexColorOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        { operationId: hexColorOperation.id, name: 'Bad Hex', type: 'Button', configuration: { value: 'invalid-hex' } },
        hexColorOperation,
      ).success,
    ).toBe(false);
  });

  it('validates text operations with text button and display widgets', () => {
    expect(
      validateWidgetForOperation(
        { operationId: textOperation.id, name: 'Send Message', type: 'Button', configuration: { value: 'Hello' } },
        textOperation,
      ).success,
    ).toBe(true);
    expect(
      validateWidgetForOperation(
        { operationId: textOperation.id, name: 'Message View', type: 'Display', configuration: { unit: '' } },
        textOperation,
      ).success,
    ).toBe(true);
  });

  it('rejects values and widget types that do not match the operation', () => {
    expect(
      validateWidgetForOperation(
        { operationId: optionsOperation.id, name: 'Wrong', type: 'Button', configuration: { value: 'missing' } },
        optionsOperation,
      ).success,
    ).toBe(false);
    expect(
      validateWidgetForOperation(
        { operationId: optionsOperation.id, name: 'Wrong', type: 'Slider', configuration: { step: 1 } },
        optionsOperation,
      ).success,
    ).toBe(false);
  });
});
