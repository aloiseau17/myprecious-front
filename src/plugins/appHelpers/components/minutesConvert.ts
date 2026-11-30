const minutesConvert = (
  min: number
): false | { hours: number; minutes: number } => {
  if (!min) return false

  const hours = min / 60
  const rhours = Math.floor(hours)
  const minutes = (hours - rhours) * 60
  const rminutes = Math.round(minutes)

  return {
    hours: rhours,
    minutes: rminutes,
  }
}

export default minutesConvert
