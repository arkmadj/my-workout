/**
 * randomId - Generates a random ID string (replaces Mantine's randomId)
 *
 * @returns Random ID string
 */
export const randomId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
