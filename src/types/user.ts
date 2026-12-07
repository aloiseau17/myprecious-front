export type UserListOrder = 'ASC' | 'DESC' | 'asc' | 'desc'

export type UserListOrderBy = 'created_at' | 'title'

export interface UserOptions {
  list_order?: UserListOrder | null
  list_order_by?: UserListOrderBy | null
}

export interface UserPasswordUpdate {
  old_password: string
  password: string
  password_confirmation: string
}

export interface User {
  email: string
  user_options?: UserOptions | null
}
