const crypto = require('crypto')
const ck = require('ckey')

const TOKEN = ck.TELEGRAM_TOKEN

/**
 * Validates Telegram Web App initData and returns the user id if valid.
 * @param {string} initData - Raw initData string from Telegram.WebApp.initData
 * @returns {number|null} - user.id or null if invalid/missing
 */
function validateInitData(initData) {
    if (!initData || typeof initData !== 'string') return null

    const params = new URLSearchParams(initData)
    const hash = params.get('hash')
    if (!hash) return null

    params.delete('hash')
    const dataCheckString = [...params.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}=${v}`)
        .join('\n')

    const secretKey = crypto
        .createHmac('sha256', 'WebAppData')
        .update(TOKEN)
        .digest()

    const calculatedHash = crypto
        .createHmac('sha256', secretKey)
        .update(dataCheckString)
        .digest('hex')

    if (calculatedHash !== hash) return null

    const userStr = params.get('user')
    if (!userStr) return null
    try {
        const user = JSON.parse(userStr)
        return user.id ?? null
    } catch {
        return null
    }
}

module.exports = { validateInitData }
