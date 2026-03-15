const ck = require('ckey')
const sheet = require('../../sheet');
const SHEET_ID = ck.SHEET_ID || process.env.SHEET_ID
const SHEET_RANGE = ck.SHEET_RANGE || process.env.SHEET_RANGE || 'Sheet1!A:D'
const SHEET_NAME = ck.SHEET_NAME || process.env.SHEET_NAME || 'Sheet1'
const { getRowIndex } = require('../utils/utils')
const sessionManager = require('../sessions');
const adminChatID = ck.ADMIN_CHAT_ID

async function handleAdminCallback(query, bot) {
    const data = JSON.parse(query.data)
    const userID = data.user
    const userSession = sessionManager.getSession(userID);

    if (!userSession) return bot.sendMessage(adminChatID, `No session found for user ${userID}`);
    if (!userSession.form) return bot.sendMessage(adminChatID, `No form data found for user ${userID}`);
    const formData = userSession.form



    if (data.action === 'sheet') {
        await bot.sendMessage(adminChatID, "Updating Sheets...")

        const allProducts = formData.products
        const changedProducts = allProducts.filter(p =>
            Number(p.ProductID) < 1000 && p.Quantity && p.Quantity !== ""
        )

        const response = await sheet.get(SHEET_RANGE, SHEET_ID)
        const rows = response.data.values

        for (const p of changedProducts) {
            const rowIndex = getRowIndex(rows, p.ProductID)
            if (!rowIndex) continue
            await sheet.update(`${SHEET_NAME}!D${rowIndex}`, [[p.Quantity]])        }

        await bot.sendMessage(adminChatID, "Google Sheets updated")
    }

}

module.exports = { handleAdminCallback }