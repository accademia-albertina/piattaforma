import type { CollectionBeforeOperationHook, Plugin, SanitizedConfig } from 'payload'

import { canAccessBackend } from '@/access/roles'

/** Elementi per richiesta e livelli di relazioni per chi non lavora nel pannello. */
export const MAX_ELEMENTI = 100
export const MAX_PROFONDITA = 2

type Lettura = { limit?: number; depth?: number; pagination?: boolean; overrideAccess?: boolean }

/**
 * Le API REST accettano `limit=0` (tutto) e `depth=10`: su un server piccolo basta qualche
 * richiesta così per riempire la memoria. Chi non lavora nel pannello legge al massimo 100
 * elementi per volta. Le letture fatte dal codice del sito (overrideAccess indicato) non cambiano.
 */
export const limitaLetture: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation !== 'read') return args
  const a = args as Lettura
  if (req.payloadAPI !== 'REST' || a.overrideAccess !== undefined || canAccessBackend(req.user))
    return args
  const limite = Number(a.limit)
  return {
    ...args,
    ...(a.limit === undefined && a.pagination !== false
      ? {}
      : { limit: limite > 0 ? Math.min(limite, MAX_ELEMENTI) : MAX_ELEMENTI, pagination: true }),
    depth: Math.min(Math.max(Number(a.depth ?? MAX_PROFONDITA) || 0, 0), MAX_PROFONDITA),
  }
}

/**
 * Regole valide per ogni collezione: tetto alle letture e versioni precedenti (bozze comprese)
 * solo a chi lavora nel pannello. Senza `readVersions` Payload le mostra a qualunque account.
 */
export const difeseApi = (): Plugin => (config) => ({
  ...config,
  collections: (config.collections ?? []).map((c) => ({
    ...c,
    access: {
      ...c.access,
      ...(c.versions
        ? { readVersions: c.access?.readVersions ?? (({ req }) => canAccessBackend(req.user)) }
        : {}),
    },
    hooks: { ...c.hooks, beforeOperation: [...(c.hooks?.beforeOperation ?? []), limitaLetture] },
  })),
})

/**
 * “Documento aperto da…”: Payload aggiunge questa collezione da solo, dopo i plugin, aperta a
 * ogni account. La usa solo il pannello, quindi serve un ruolo del pannello.
 */
export function chiudiBlocchiDocumenti(config: SanitizedConfig): SanitizedConfig {
  const blocchi = config.collections.find((c) => c.slug === 'payload-locked-documents')
  if (blocchi) {
    const pannello = ({ req }: { req: { user?: unknown } }) =>
      canAccessBackend(req.user as Parameters<typeof canAccessBackend>[0])
    Object.assign(blocchi.access, {
      create: pannello,
      read: pannello,
      update: pannello,
      delete: pannello,
    })
  }
  return config
}
