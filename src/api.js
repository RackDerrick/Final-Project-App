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

