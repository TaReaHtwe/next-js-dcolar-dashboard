import { z } from 'zod';

const timestamp = z.number().int().nonnegative();
export const monitorSchema = z.object({
  checked: timestamp,
  mail: z.enum(['Email enabled','Email pending','Dashboard only']),
  incidents:z.array(z.object({
    key:z.string().max(32),title:z.string().max(80),detail:z.string().max(160),
    start:timestamp,end:timestamp
  })).max(300),
  days:z.array(z.object({date:z.string().max(10),text:z.string().max(500)})).max(30)
});
export type Monitor = z.infer<typeof monitorSchema>;
