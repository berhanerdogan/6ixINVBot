const ck = require('ckey')
const sheet = require('../../sheet')
const adminChatID = ck.ADMIN_CHAT_ID
const SHEET_ID = ck.SHEET_ID
const SHEET_RANGE = ck.SHEET_RANGE


exports.requestRestock = async (bot, chatID) => {
    try {
        const response = await sheet.get(SHEET_RANGE, SHEET_ID)
        const products = response.data.values.slice(1).map(row => {
            const [ID, SKU, Name, Quantity] = row;
            return { ID, Name, Quantity: Quantity }
        })
    
        let lowMessage = "Restock needed:\n"
        let lowStock = false
    
    
        products.forEach(flower => {
            if (Number(flower.Quantity) < 6) {
                lowMessage += `- ${flower.Name} | ${flower.Quantity} left\n`
                lowStock = true
            }
        })
    
        if (lowStock) {
            await bot.sendMessage(adminChatID, lowMessage,)
            await bot.sendMessage(chatID, "Restock request sent")
        } else {
            await bot.sendMessage(chatID, "All stocks are sufficient")
        }
    
    } catch (error) {
        console.error(error)
        await bot.sendMessage(chatID, "Failed to check the stock")
    }

}



