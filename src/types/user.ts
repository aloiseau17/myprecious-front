export interface UserOptions {
  list_order: string
  list_order_by: string
}

export interface User {
  email: string
  user_options?: UserOptions | null
}
