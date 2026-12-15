import { toUrlSearchParams } from '../lib/to-url-search-params.ts'
import type { DAGAPI } from './index.ts'
import type { HTTPRPCClient } from '../lib/core.ts'

export function createStat (client: HTTPRPCClient): DAGAPI['stat'] {
  return async function stat (cid, options = {}) {
    const res = await client.post('dag/stat', {
      signal: options.signal,
      searchParams: toUrlSearchParams({
        arg: cid.toString(),
        ...options
      }),
      headers: options.headers
    })

    const text = await res.text()
    const lines = text.trim().split('\n').filter(line => line.length > 0)
    const data = JSON.parse(lines[lines.length - 1])
    const dagStat = data.DagStats?.[0] ?? {}

    return {
      cid,
      size: dagStat.Size ?? 0,
      numBlocks: dagStat.NumBlocks ?? 0,
      totalSize: data.TotalSize ?? 0
    }
  }
}
