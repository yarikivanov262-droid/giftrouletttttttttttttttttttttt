export declare class TelegramBotAPI {
    static sendMessage(chatId: number, text: string, options?: any): Promise<any>;
    static notifyAdminAboutWithdrawal(withdrawal: any): Promise<void>;
    static checkSubscription(userId: number, channel: string): Promise<boolean>;
    static getUserInfo(userId: number): Promise<any>;
}
//# sourceMappingURL=telegram-bot.d.ts.map