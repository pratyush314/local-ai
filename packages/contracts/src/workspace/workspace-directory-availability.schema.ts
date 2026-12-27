import { z } from 'zod';

export const workspaceDirectoryAvailabilitySchema = z.object({
	available: z.boolean(),
});

export type WorkspaceDirectoryAvailability = z.infer<
	typeof workspaceDirectoryAvailabilitySchema
>;
