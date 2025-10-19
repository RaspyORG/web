type LogLevel = "log" | "warn" | "error" | "debug"

export function logger(message: string | Error, level: LogLevel = "log"): void {
  const timestamp = new Date().toISOString()
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`

  if (message instanceof Error) {
    console[level](prefix, message.message, message.stack)
  } else {
    console[level](prefix, message)
  }
}
