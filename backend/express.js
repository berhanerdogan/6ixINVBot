const ck = require('ckey')
const express = require('express')
const cors = require('cors')
const sheet = require('./src/sheet')
const path = require('path')
const { init, bot, getChatID } = require('./src/telegram/index')
const sessionManager = require('./src/telegram/sessions')
const { validateInitData } = require('./src/telegram/validateInitData')

const app = express()
const PORT = ck.PORT
const TOKEN = ck.TELEGRAM_TOKEN
const ADMIN = ck.ADMIN_CHAT_ID

app.use(cors({
    origin: [
        'https://web.telegram.org',
        'https://t.me'
    ],
    methods: ['GET', 'POST'],
    credentials: true,
}))

app.use(express.json())

app.post(`/bot${TOKEN}`, (req, res) => {
    bot.processUpdate(req.body)
    res.sendStatus(200)
})

app.post("/form", async (req, res) => {
    const formData = req.body.formData
    const initData = req.body.initData
    const userId = initData ? validateInitData(initData) : null
    const sessionChatId = userId ?? getChatID()
    const isProduction = process.env.NODE_ENV === 'production'

    if (!sessionChatId) {
        res.status(400).json({ ok: false, error: 'Could not identify user. Open the app from Telegram.' })
        return
    }
    if (isProduction && !userId) {
        res.status(400).json({ ok: false, error: 'Invalid or missing Telegram data. Open the app from Telegram and try again.' })
        return
    }

    const session = sessionManager.getSession(sessionChatId)
    session.form = formData

    const form = session.form
    const changedProducts = form.products.filter(p => (p.Quantity && p.Quantity != ""))

    try {
        const text = `*📦 Mismatch Report*
            *Budtender:* ${form.bName}
            *Date:* ${form.date}
            *Shift:* ${form.shift}
            --------------------
            ${changedProducts.map(p => `• ${p.Name}: ${p.Quantity}`).join("\n")}
            --------------------
            *Deposited:* ${form.deposited}
            *Expected:* ${form.expected}
            ---------------------
            *Cash:* ${form.cash}
            *Coin:* ${form.coin}
            *Total:* ${form.total}`
            .split("\n")
            .map(line => line.trim())
            .join("\n")

        await bot.sendMessage(ADMIN, text, {
            parse_mode: "Markdown",
            reply_markup: {
                inline_keyboard: [
                    [
                        { text: "Update Google Sheets", callback_data: JSON.stringify({ action: "sheet", user: sessionChatId }) }
                    ]
                ]
            }
        })
    } catch (error) {
        console.error(error)
    }
    res.json({ ok: true })
})

app.get('/api/all-products', async (req, res) => {
    try {
        const SHEET_ID = ck.SHEET_ID || process.env.SHEET_ID
        const SHEET_RANGE = ck.SHEET_RANGE || process.env.SHEET_RANGE || 'Sheet1!A:D'
        const sheetRaw = await sheet.get(SHEET_RANGE, SHEET_ID)
        const sheetValues = sheetRaw.data.values
        const sheetHeader = sheetValues[0]
        const sheetRows = sheetValues.slice(1)

        const sheetData = sheetRows.map(row => {
            const obj = {};
            sheetHeader.forEach((header, index) => {
                obj[header] = row[index] || ""
            });
            return obj
        })

        res.json(sheetData)
    } catch (error) {
        console.error("Sheets/API error:", error.message, error.stack)
        res.status(500).json({ error: 'Failed to load sheet data' })
    }
})

app.use(express.static(path.join(__dirname, "../frontend/tgbot_web/dist")))
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/tgbot_web/dist/index.html'))
})

app.listen(PORT, async () => {
    init()
    await sheet.init()
    console.log(PORT)
    console.log(`Server running on port ${PORT}`);
})