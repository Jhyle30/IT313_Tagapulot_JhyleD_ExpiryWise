import { z } from 'zod';
import { CATEGORIES, UNITS } from '../constants/categories';

const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

export const foodSchema = z.object({
  name: z.string().trim().min(1, 'Enter a food name.').max(100, 'Name must be 100 characters or fewer.'),
  category: z.enum(CATEGORIES),
  quantity: z
    .string()
    .trim()
    .min(1, 'Enter a quantity.')
    .transform(Number)
    .pipe(z.number().finite().positive('Quantity must be greater than zero.')),
  unit: z.enum(UNITS),
  purchase_date: z.string().refine(isValidDate, 'Enter a valid date in YYYY-MM-DD format.'),
  expiration_date: z.string().refine(isValidDate, 'Enter a valid date in YYYY-MM-DD format.'),
  storage_location: z.string().trim().min(1, 'Enter a storage location.').max(100),
  notes: z.string().max(1000, 'Notes must be 1,000 characters or fewer.').nullable().optional(),
  image_url: z.string().min(1).nullable().optional(),
});

export type FoodFormInput = z.input<typeof foodSchema>;
export type FoodFormValues = z.output<typeof foodSchema>;
