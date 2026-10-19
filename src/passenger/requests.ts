import type { Answers, ServiceRequestSpec } from '../config/serviceRequests';
import { formatDate, parseDate } from '../utils/date';

// Every field is required unless marked optional; numbers must be whole and
// above zero. Cross-field checks run on top.
export function validateRequest(
  spec: ServiceRequestSpec,
  values: Answers,
): Answers {
  const errors: Answers = {};
  spec.fields.forEach(field => {
    const value = (values[field.id] ?? '').trim();
    if (!value) {
      if (field.type === 'text' && field.optional) {
        return;
      }
      errors[field.id] =
        field.type === 'choice'
          ? 'Choose one.'
          : field.type === 'date'
          ? 'Choose a date.'
          : 'Fill this in.';
      return;
    }
    if (field.type === 'text' && field.numeric) {
      if (!/^\d+$/.test(value) || Number(value) < 1) {
        errors[field.id] = 'Enter a number, e.g. 5.';
      }
    }
  });
  return { ...spec.validate?.(values), ...errors };
}

// Answers as the customer reads them: option labels and "17 Dec 2026" dates.
export function readableAnswers(
  spec: ServiceRequestSpec,
  values: Answers,
): Answers {
  const answers: Answers = {};
  spec.fields.forEach(field => {
    const value = (values[field.id] ?? '').trim();
    if (field.type === 'choice') {
      answers[field.id] =
        field.options.find(option => option.id === value)?.label ?? value;
    } else if (field.type === 'date') {
      const date = parseDate(value);
      answers[field.id] = date ? formatDate(date) : value;
    } else {
      answers[field.id] = value;
    }
  });
  return answers;
}

export function requestDetails(
  spec: ServiceRequestSpec,
  values: Answers,
): { label: string; value: string }[] {
  const answers = readableAnswers(spec, values);
  return spec.fields
    .filter(field => answers[field.id])
    .map(field => ({ label: field.label, value: answers[field.id] }));
}
