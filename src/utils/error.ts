export class NotFoundError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'NotFoundError'
  }
}

export const isNotFound = (error: unknown): boolean => error instanceof NotFoundError

export const errorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message) return error.message
  return 'The ravens failed to arrive. Please try again.'
}
