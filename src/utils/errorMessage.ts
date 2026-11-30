import { isAxiosError } from 'axios'

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<unknown>(error)) {
    const responseData = error.response?.data
    if (typeof responseData === 'string') return responseData

    if (
      typeof responseData === 'object' &&
      responseData !== null &&
      'message' in responseData &&
      typeof responseData.message === 'string'
    ) {
      return responseData.message
    }
  }

  return error instanceof Error ? error.message : 'An unexpected error occurred'
}
