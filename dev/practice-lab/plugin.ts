// Vite dev-server middleware for the in-page practice lab: /api/lab/health
// and /api/lab/run. Dev-only by construction: `apply: 'serve'` keeps it out
// of every build and preview, and requests must come from loopback.
//
// Never run `npm run dev -- --host`: that would expose these endpoints to
// the LAN. The loopback guard rejects such requests, but the flag should
// not be used with this plugin at all.

import type { IncomingMessage, ServerResponse } from 'node:http'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { labRecipeFor } from '../../src/practice/lab-recipes.ts'
import { detectCompiler, LabSubmissionError, runSubmission } from './runner.ts'
import type { SubmissionFiles } from './runner.ts'

const MAX_BODY_BYTES = 1024 * 1024
const EXERCISE_ID = /^[a-z0-9-]+\/[a-z0-9-]+$/

const LOOPBACK_ADDRESSES = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

class BodyTooLargeError extends Error {}

function respond(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolvePromise, rejectPromise) => {
    const chunks: Buffer[] = []
    let size = 0
    let overflow = false
    req.on('data', (chunk: Buffer) => {
      if (overflow) return
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        // Keep draining the upload so the 413 response can be delivered;
        // destroying the socket mid-upload would reset the connection.
        overflow = true
        chunks.length = 0
        req.resume()
        rejectPromise(new BodyTooLargeError())
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (!overflow) resolvePromise(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', (error) => {
      if (!overflow) rejectPromise(error)
    })
  })
}

interface RunPayload {
  exerciseId: string
  files: SubmissionFiles
}

function parseRunPayload(raw: string): RunPayload | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null) return null
  const { exerciseId, files } = parsed as { exerciseId?: unknown; files?: unknown }
  if (typeof exerciseId !== 'string' || !EXERCISE_ID.test(exerciseId)) return null
  if (typeof files !== 'object' || files === null || Array.isArray(files)) return null
  const clean: Record<string, string> = {}
  for (const [key, value] of Object.entries(files as Record<string, unknown>)) {
    if (typeof value !== 'string') return null
    clean[key] = value
  }
  return { exerciseId, files: clean }
}

export default function practiceLab(): Plugin {
  return {
    name: 'practice-lab',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root
      // Jobs run one at a time; the queue never rejects onward.
      let queue: Promise<unknown> = Promise.resolve()

      function enqueue<T>(job: () => Promise<T>): Promise<T> {
        const result = queue.then(job, job)
        queue = result.then(() => undefined, () => undefined)
        return result
      }

      async function handleRun(req: IncomingMessage, res: ServerResponse): Promise<void> {
        let raw: string
        try {
          raw = await readBody(req)
        } catch (error) {
          if (error instanceof BodyTooLargeError) {
            respond(res, 413, { error: 'request body is too large' })
          } else {
            respond(res, 400, { error: 'the request body could not be read' })
          }
          return
        }
        const payload = parseRunPayload(raw)
        if (payload === null) {
          respond(res, 400, { error: 'expected { exerciseId, files } with string file contents' })
          return
        }
        const slash = payload.exerciseId.indexOf('/')
        const practiceDir = payload.exerciseId.slice(0, slash)
        const exerciseDir = payload.exerciseId.slice(slash + 1)
        // labRecipeFor synthesizes a default recipe for any shape-valid id;
        // require the exercise to exist on disk before anything is compiled.
        if (!existsSync(join(root, 'practice', practiceDir, exerciseDir, 'starter.cpp'))) {
          respond(res, 404, { error: `unknown exercise: ${payload.exerciseId}` })
          return
        }
        const recipe = labRecipeFor(practiceDir, exerciseDir)
        if (recipe === null) {
          respond(res, 404, { error: `unknown exercise: ${payload.exerciseId}` })
          return
        }
        try {
          const result = await enqueue(() => runSubmission(recipe, payload.files))
          respond(res, 200, { exerciseId: payload.exerciseId, ok: true, ...result })
        } catch (error) {
          if (error instanceof LabSubmissionError) {
            respond(res, 400, { error: error.message })
          } else {
            respond(res, 500, { error: error instanceof Error ? error.message : String(error) })
          }
        }
      }

      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0] ?? ''
        if (!path.startsWith('/api/lab/')) {
          next()
          return
        }
        const remote = req.socket.remoteAddress ?? ''
        if (!LOOPBACK_ADDRESSES.has(remote)) {
          respond(res, 403, { error: 'the practice lab only answers requests from this machine' })
          return
        }
        if (req.method === 'GET' && path === '/api/lab/health') {
          try {
            respond(res, 200, { ok: true, compiler: detectCompiler() })
          } catch (error) {
            respond(res, 503, { ok: false, reason: error instanceof Error ? error.message : String(error) })
          }
          return
        }
        if (req.method === 'POST' && path === '/api/lab/run') {
          void handleRun(req, res)
          return
        }
        respond(res, 404, { error: `unknown practice-lab route: ${path}` })
      })
    },
  }
}
