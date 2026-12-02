'use server'

type Role = 'candidate' | 'employer'

interface Session {
  token: string
  refreshToken: string
  user: { id: string; email: string; userType: string; name: string }
}

const profiles = {
  candidate: { fullName: 'Алексей Ветров' },
  employer: { companyName: 'Студия Северного света', contactName: 'Марина Волкова' },
}

export async function createLocalDemoSession(role: Role): Promise<Session | null> {
  const accountId = process.env.TALENTMATCH_DEMO_ACCOUNT_ID
  const password = process.env.TALENTMATCH_DEMO_PASSWORD
  if (process.env.NODE_ENV !== 'development' ||
      process.env.NEXT_PUBLIC_PERSISTENT_DEMO !== 'true' ||
      !accountId || !password ||
      (role !== 'candidate' && role !== 'employer')) return null

  const credentials = { email: `${role}-${accountId}@example.com`, password }
  const auth = (path: string, body: object) => fetch(`http://127.0.0.1:4000/api/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  })

  let response = await auth('login', credentials)
  if (response.status === 401) {
    response = await auth(`${role}/register`, { ...credentials, ...profiles[role] })
    // Another tab can create the same local account between login and registration.
    if (!response.ok) response = await auth('login', credentials)
  }
  if (!response.ok) return null

  const { success, data } = await response.json() as { success?: boolean; data?: Session }
  if (!success || !data?.token || !data.refreshToken || data.user?.userType.toLowerCase() !== role) return null
  return data
}
