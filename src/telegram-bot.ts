// Telegram Bot API helper
// This file contains helper functions for interacting with Telegram Bot API
// In production, these would be called from a backend server

const BOT_TOKEN = '8356357930:AAGLYEB09IvRU2RBfOIYxMqAxXBNylTbciM';
const API_BASE = `https://api.telegram.org/bot${BOT_TOKEN}`;

export class TelegramBotAPI {
    // Send message to user
    static async sendMessage(chatId: number, text: string, options?: any): Promise<any> {
        try {
            const response = await fetch(`${API_BASE}/sendMessage`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    chat_id: chatId,
                    text,
                    parse_mode: 'HTML',
                    ...options
                })
            });
            return await response.json();
        } catch (error) {
            console.error('Error sending message:', error);
            return null;
        }
    }

    // Send notification about withdrawal request
    static async notifyAdminAboutWithdrawal(withdrawal: any): Promise<void> {
        // In production, this would send a message to admin
        // For now, just log it
        console.log('Withdrawal request:', withdrawal);
        
        // Example: Send to admin chat (replace with actual admin chat ID)
        // await this.sendMessage(ADMIN_CHAT_ID, `Новый запрос на вывод:\nПользователь: ${withdrawal.username}\nПриз: ${withdrawal.prizeName}`);
    }

    // Verify user subscription to channel
    static async checkSubscription(userId: number, channel: string): Promise<boolean> {
        try {
            const response = await fetch(`${API_BASE}/getChatMember`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    chat_id: `@${channel}`,
                    user_id: userId
                })
            });
            const data = await response.json();
            return data.result?.status === 'member' || data.result?.status === 'administrator' || data.result?.status === 'creator';
        } catch (error) {
            console.error('Error checking subscription:', error);
            return false;
        }
    }

    // Get user info
    static async getUserInfo(userId: number): Promise<any> {
        try {
            // This would typically be done server-side
            // For client-side, we use Telegram WebApp API
            return null;
        } catch (error) {
            console.error('Error getting user info:', error);
            return null;
        }
    }
}

// Note: Most Telegram Bot API calls should be made from a backend server
// for security reasons (to protect the bot token).
// This file is provided as a reference for the structure.

