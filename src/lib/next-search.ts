import { z } from "zod";

export const nextSearchSchema = z.object({ next: z.string().optional() });
