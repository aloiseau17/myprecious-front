let timeout: ReturnType<typeof setTimeout> | undefined

const debounce = (cb: () => void, wait: number): void => {
  clearTimeout(timeout)
  timeout = setTimeout(cb, wait)
}

export default debounce
