// API functions for interacting with the backend
// Small wrapper around fetch to handle JSON responses and errors for every component.

export async function api(path, { method = 'GET', body, headers = {} } = {}) {
    const options = { method, headers: { ...headers } }
    if (body !== undefined) {
        options.body = JSON.stringify(body)
        options.headers['Content-Type'] = 'application/json'
    }

    let response
    try {
        response = await fetch(`/api${path}`, options)
    } catch (error) {
        throw new Error(`Network error: ${error.message}`)
    }

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
        const error = new Error(data.error || `Request failed (${response.status}).`)
        error.status = response.status
        error.details = data.errors || []
        throw error
    }

    return data
}


// ---- Edit Keys ----
// This will have the browser make a sercret edit key for each user 

const STORAGE_KEY = 'msj-revuew-edit-key'

function readKeys() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
    } catch {
        return {}
    }
}

export function saveEditKey(reviewId, key) {
    const keys = readKeys()
    keys[reviewId] = key
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys))
}

export function getEditKey(reviewId) {
    return readKeys()[reviewId] || null
}

export function forgetEditKey(reviewId) {
    const keys = readKeys()
    delete keys[reviewId]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(keys))
}

export function stars(n) {
    const full = Math.round(Number(n) || 0)
    return '★'.repeat(full) + '☆'.repeat(5 - full)
}

export function formatDate(sqliteDate) {
    if (!sqliteDate) return ''
    // SQLite CURRENT_TIMESTAMP is UTC in "YYYY-MM-DD HH:MM:SS" form
    return new Date(sqliteDate.replace(' ', 'T') + 'Z').toLocaleDateString()
}