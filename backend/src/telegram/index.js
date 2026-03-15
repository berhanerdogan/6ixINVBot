const ck = require('ckey')
const TelegramBot = require("node-telegram-bot-api")

const TOKEN = ck.TELEGRAM_TOKEN
const URL = ck.PUBLIC_URL
const adminChatID = ck.ADMIN_CHAT_ID

const bot = new TelegramBot(TOKEN)
bot.setWebHook(`${URL}/bot${TOKEN}`)

const sessionManager = require('./sessions');

const { handleAdminCallback } = require('./handlers/adminHandler')
const { handleUserCallback } = require('./handlers/userHandler')


let chatID

function init() {
    bot.onText(/\/six/, (msg) => {
        chatID = msg.chat.id;

        const options = {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'Start a Count', web_app: { url: URL } }],
                    [{ text: 'Request Restock', callback_data: 'restock' }],
                    [{ text: 'Reset', callback_data: 'reset' }],
                    [{ text: 'Help', callback_data: 'help' }]
                ]
            }
        };

        bot.sendMessage(chatID, 'Welcome to 6ixINVBot', options);
    });


    bot.on("callback_query", async (query) => {
        chatID = query.message.chat.id
        const data = query.data
        const session = sessionManager.getSession(chatID)
        try {
            const parsed = typeof data === 'string' ? JSON.parse(data) : data
            if (parsed && typeof parsed.action === 'string') session.action = parsed.action
        } catch {
            // User callbacks use plain strings (restock, reset, help), not JSON
        }

        if (chatID == adminChatID) {
            handleAdminCallback(query, bot)
        } else {
            handleUserCallback(query, bot, chatID)
        }
    })
}

function getChatID() {
    return chatID
}

module.exports = { init, bot, getChatID }
