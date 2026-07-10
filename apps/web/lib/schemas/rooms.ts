import { z } from 'zod';

export const roomDtoSchema = z
  .object({
    id: z.string(),
    name: z.string(),
  })
  .loose();

const FORBIDDEN_ROOM_NAME_CHARS_REGEX = /[:;'"`]/;

export const roomNameSchema = z
  .string()
  .transform((val) => val.trim())
  .pipe(
    z
      .string()
      .min(3, 'Room name must be at least 3 characters long.')
      .max(64, 'Room name must be at most 64 characters long.')
      .refine(
        (val) => !FORBIDDEN_ROOM_NAME_CHARS_REGEX.test(val),
        'Room name cannot contain special characters: : ; \' " `',
      ),
  );

export const createRoomRequestSchema = z.object({
  name: roomNameSchema,
});

export const updateRoomRequestSchema = z.object({
  name: roomNameSchema,
});

export const roomCreatedResponseSchema = z.union([
  z.object({ id: z.string() }),
  z
    .object({})
    .loose()
    .transform(() => ({ id: '' })),
]);

export type RoomDto = z.infer<typeof roomDtoSchema>;
export type CreateRoomRequest = z.infer<typeof createRoomRequestSchema>;
export type UpdateRoomRequest = z.infer<typeof updateRoomRequestSchema>;
export type RoomCreatedResponse = z.infer<typeof roomCreatedResponseSchema>;
