import type { User } from '~/types/user'

export interface AuthState {
  user: User | null
}

export interface Auth {
  $state: AuthState
}
