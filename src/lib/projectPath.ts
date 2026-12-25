import { appDataDir, join } from '@tauri-apps/api/path'

export async function getProjectRoot(defaultProjectPath: string): Promise<string> {
  if (defaultProjectPath.trim()) {
    return defaultProjectPath.trim()
  }

  return join(await appDataDir(), 'projects')
}
