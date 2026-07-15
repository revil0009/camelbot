const express = require('express');
const cors = require('cors');
const TelegramBot = require('node-telegram-bot-api');

const app = express();
app.use(cors());
app.use(express.json());

// 1. ضع هنا الـ Token الخاص بالبوت الذي حصلت عليه من BotFather
const TOKEN = 'ضع_هنا_TOKEN_البوت_الخاص_بك'; 
const bot = new TelegramBot(TOKEN, { polling: true });

// قاعدة بيانات مؤقتة لحفظ نقاط اللاعبين في الذاكرة
const usersDatabase = {};

// 2. عندما يرسل شخص رسالة للبوت (/start)
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const firstName = msg.from.first_name;

    bot.sendMessage(chatId, `أهلاً بك يا ${firstName} في لعبة التعدين! 🐹\nاضغط على الزر أدناه لبدء جمع النقاط:`, {
        reply_markup: {
            inline_keyboard: [
                [
                    {
                        text: "🎮 ابدأ اللعب الآن",
                        // ضع هنا رابط اللعبة الذي حصلت عليه من خطوة الرفع (Netlify أو Vercel)
                        web_app: { url: "https://your-game-url.netlify.app" } 
                    }
                ]
            ]
        }
    });
});

// 3. رابط (API) تستدعيه اللعبة لحفظ واسترجاع النقاط
app.post('/api/sync', (req, res) => {
    const { userId, clicks } = req.body;

    if (!userId) {
        return res.status(400).json({ error: 'ID المستخدم مطلوب' });
    }

    // إذا كان المستخدم جديداً، نبدأ نقاطه من الصفر
    if (!usersDatabase[userId]) {
        usersDatabase[userId] = { score: 0 };
    }

    // إضافة النقرات الجديدة إلى رصيد المستخدم
    if (clicks) {
        usersDatabase[userId].score += clicks;
    }

    res.json({ score: usersDatabase[userId].score });
});

// تشغيل السيرفر على منفذ 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`السيرفر يعمل على المنفذ ${PORT}`);
});