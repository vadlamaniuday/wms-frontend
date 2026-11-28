import { config as loadEnv } from 'dotenv'

loadEnv({ path: '.env.test', quiet: true })
loadEnv({ path: '.env', quiet: true })

export type DemoRole = 'admin' | 'auditor' | 'technician'

export interface Credentials {
  username: string
  password: string
}

const ROLE_ENV: Record<
  DemoRole,
  { username: string; password: string }
> = {
  admin: {
    username: 'EVAL_ADMIN_USERNAME',
    password: 'EVAL_ADMIN_PASSWORD',
  },
  auditor: {
    username: 'EVAL_AUDITOR_USERNAME',
    password: 'EVAL_AUDITOR_PASSWORD',
  },
  technician: {
    username: 'EVAL_TECHNICIAN_USERNAME',
    password: 'EVAL_TECHNICIAN_PASSWORD',
  },
}

export function getCredentials(role: DemoRole): Credentials {
  const names = ROLE_ENV[role]
  const username = process.env[names.username]?.trim() ?? ''
  const password = process.env[names.password] ?? ''
  if (!username || !password) {
    throw new Error(
      `Missing ${names.username} or ${names.password}. The evaluation harness ` +
        'supplies these; for local runs set them in your shell or .env.test.',
    )
  }
  return { username, password }
}

export const API_BASE_URL = (
  process.env.API_BASE_URL ||
  process.env.VITE_API_BASE_URL ||
  process.env.REACT_APP_API_BASE_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '')
