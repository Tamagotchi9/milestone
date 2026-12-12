export const withVerifiedTls = (connectionString: string) => {
  const url = new URL(connectionString)
  url.searchParams.set('sslmode', 'verify-full')
  return url.toString()
}
