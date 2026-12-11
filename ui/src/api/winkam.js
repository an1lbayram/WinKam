function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms))
}

/**
 * Raised when an IPC call to the Electron main process fails to complete
 * (i.e. the `invoke()` promise itself rejects, as opposed to the handler
 * resolving with an `{ ok: false, error }` payload). Carries enough
 * context (channel, attempt count, underlying cause) for callers to show
 * a useful message or decide whether to retry.
 */
export class WinkamApiError extends Error {
    constructor(message, { code = 'ipc_invoke_failed', channel, attempts = 1, retryable = false, cause } = {}) {
        super(message)
        this.name = 'WinkamApiError'
        this.code = code
        this.channel = channel
        this.attempts = attempts
        this.retryable = retryable
        if (cause !== undefined) this.cause = cause
    }
}

// Transport-level failures (IPC channel missing, main process crashed mid-call,
// etc.) are usually transient and safe to retry. Anything else is treated as
// non-retryable by default so callers don't loop on a deterministic failure.
function defaultIsRetryable(error) {
    const message = String(error ?.message ?? error ?? '')
    return /No handler registered|ERR_IPC|disconnected|timed? ?out/i.test(message)
}

/**
 * Wraps `window.winkam.invoke` with bounded retries and exponential backoff.
 * On final failure, rejects with a `WinkamApiError` describing the channel,
 * number of attempts made, and whether the failure looked retryable.
 */
export async function invokeWithRetry(channel, payload, { retries = 2, retryDelayMs = 250, isRetryable = defaultIsRetryable } = {}) {
    let lastError
    for (let attempt = 1; attempt <= retries + 1; attempt++) {
        try {
            // Payload'suz kanallarda ikinci argumani hic gecirmiyoruz; boylece
            // IPC cagrisi tam olarak `invoke(channel)` seklinde kalir.
            return await (payload === undefined
                ? window.winkam.invoke(channel)
                : window.winkam.invoke(channel, payload))
        } catch (err) {
            lastError = err
            const retryable = isRetryable(err)
            if (!retryable || attempt > retries) {
                throw new WinkamApiError(`"${channel}" IPC cagrisi basarisiz oldu: ${err ?.message ?? err}`, {
                    channel,
                    attempts: attempt,
                    retryable,
                    cause: err,
                })
            }
            await sleep(retryDelayMs * attempt)
        }
    }
    // Unreachable, but keeps control flow analysis happy.
    throw lastError
}

/**
 * Checks if the Electron context bridge has been successfully injected.
 */
function hasElectronBridge() {
    return (
        typeof window !== 'undefined' &&
        window.winkam &&
        typeof window.winkam.invoke === 'function' &&
        typeof window.winkam.on === 'function'
    )
}

export function isElectronAvailable() {
    return hasElectronBridge()
}

// --- API Functions ---

export async function electronPing() {
    if (hasElectronBridge()) {
        return await invokeWithRetry('winkam:ping')
    }
    // Mock
    await sleep(200)
    return { ok: true, elevated: false }
}

export async function listLogs() {
    if (hasElectronBridge()) {
        return await invokeWithRetry('winkam:logs:list')
    }
    // Mock
    await sleep(300)
    return {
        ok: true,
        files: [
            { name: 'winkam_mock_20231001.log', size: 1024 * 12 },
            { name: 'winkam_mock_20231002.log', size: 1024 * 5 },
        ],
    }
}

export async function readLog(name) {
    if (hasElectronBridge()) {
        return await invokeWithRetry('winkam:logs:read', { name })
    }
    // Mock
    await sleep(300)
    return {
        ok: true,
        content: `[MOCK LOG] ${name}\n\nİşlem başarıyla simüle edildi.\nTemizlenen alan: 450 MB`,
    }
}

export function createRunner({ onChunk, onExit }) {
    if (hasElectronBridge()) {
        // --- Real Electron Runner ---
        const unsubOut = window.winkam.on('winkam:output', (data) => onChunk ?.(data))
        const unsubExit = window.winkam.on('winkam:exit', (data) => onExit ?.(data))

        return {
            async run(cmd, args) {
                // This calls the 'winkam:start' handler in main.mjs
                return await window.winkam.invoke('winkam:start', { cmd, args })
            },
            dispose() {
                unsubOut()
                unsubExit()
            },
        }
    }

    // --- Mock Runner for Web ---
    let active = true
    return {
        async run(cmd, args) {
            const id = Math.random().toString(36).slice(2)
            setTimeout(async() => {
                if (!active) return
                onChunk({ id, chunk: `[MOCK] ${cmd} başlatılıyor... Parametreler: ${JSON.stringify(args || {})}\n` })
                await sleep(500)
                if (!active) return
                onChunk({ id, chunk: `[MOCK] İşlem yürütülüyor...\n` })
                await sleep(500)
                if (!active) return
                onChunk({ id, chunk: `[MOCK] İşlem tamamlandı.\n` })
                onExit({ id, code: 0 })
            }, 100)
            return id
        },
        dispose() {
            active = false
        },
    }
}