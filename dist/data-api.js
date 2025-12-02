// Data Store using API instead of localStorage
import { api } from './api';
class DataStoreAPI {
    constructor() {
        this.currentUser = null;
    }
    async init() {
        // API-based store doesn't need local initialization
    }
    // User methods
    async getUser(userId) {
        try {
            const result = await api.getUser(userId);
            this.currentUser = result.user;
            return result.user;
        }
        catch (error) {
            console.error('Error getting user:', error);
            return null;
        }
    }
    async createUser(userId, username, firstName, lastName, avatar) {
        try {
            await api.createUser({
                user_id: userId,
                username,
                first_name: firstName,
                last_name: lastName,
                avatar
            });
            return await this.getUser(userId);
        }
        catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }
    updateUser(userId, updates) {
        // Updates are handled server-side after API calls
        if (this.currentUser && this.currentUser.id === userId) {
            Object.assign(this.currentUser, updates);
        }
    }
    // Case methods
    async getAllCases() {
        try {
            const result = await api.getCases('all');
            return result.cases.map(this.mapCaseFromDB);
        }
        catch (error) {
            console.error('Error getting cases:', error);
            return [];
        }
    }
    async getCasesByRarity(rarity) {
        try {
            const result = await api.getCases(rarity);
            return result.cases.map(this.mapCaseFromDB);
        }
        catch (error) {
            console.error('Error getting cases:', error);
            return [];
        }
    }
    getCase(caseId) {
        // This would need a separate API call, for now return undefined
        return undefined;
    }
    async openCase(userId, caseId, openCount = 1) {
        try {
            const result = await api.openCase(userId, caseId, openCount);
            // Refresh user data
            await this.getUser(userId);
            return result;
        }
        catch (error) {
            console.error('Error opening case:', error);
            throw error;
        }
    }
    // Prize methods
    async getAllPrizes() {
        try {
            const result = await api.getPrizes();
            return result.prizes.map(this.mapPrizeFromDB);
        }
        catch (error) {
            console.error('Error getting prizes:', error);
            return [];
        }
    }
    getPrize(prizeId) {
        // Would need separate API call
        return undefined;
    }
    // Task methods
    async getAllTasks(userId) {
        try {
            const result = await api.getTasks(userId);
            return result.tasks.map(this.mapTaskFromDB);
        }
        catch (error) {
            console.error('Error getting tasks:', error);
            return [];
        }
    }
    async completeTask(userId, taskId) {
        try {
            await api.completeTask(userId, taskId);
            await this.getUser(userId);
        }
        catch (error) {
            console.error('Error completing task:', error);
            throw error;
        }
    }
    // Promo code methods
    async usePromoCode(userId, code) {
        try {
            await api.usePromo(userId, code);
            await this.getUser(userId);
            return true;
        }
        catch (error) {
            console.error('Error using promo code:', error);
            return false;
        }
    }
    // Withdrawal methods
    async withdrawItem(userId, inventoryId) {
        try {
            await api.withdraw(userId, inventoryId);
            await this.getUser(userId);
        }
        catch (error) {
            console.error('Error withdrawing item:', error);
            throw error;
        }
    }
    // Rating
    async getRating(period = 'all') {
        try {
            const result = await api.getRating(period);
            return result.ratings.map(this.mapRatingFromDB);
        }
        catch (error) {
            console.error('Error getting rating:', error);
            return [];
        }
    }
    // Helper methods to map database format to TypeScript types
    mapCaseFromDB(dbCase) {
        // API returns prizes with full data, preserve it
        const prizes = (dbCase.prizes || []).map((cp) => ({
            id: cp.id || cp.prize_id,
            prizeId: cp.prize_id,
            chance: parseFloat(cp.chance),
            // Preserve full prize data from API
            prize_name: cp.prize_name,
            prize_image: cp.prize_image,
            prize_type: cp.prize_type
        }));
        return {
            id: dbCase.id,
            name: dbCase.name,
            price: parseFloat(dbCase.price),
            priceType: dbCase.price_type,
            rarity: dbCase.rarity,
            image: dbCase.image,
            prizes: prizes,
            totalOpened: parseInt(dbCase.total_opened) || 0,
            maxOpened: dbCase.max_opened ? parseInt(dbCase.max_opened) : undefined,
            isActive: dbCase.is_active === 1 || dbCase.is_active === true
        };
    }
    mapPrizeFromDB(dbPrize) {
        return {
            id: dbPrize.id,
            name: dbPrize.name,
            image: dbPrize.image,
            type: dbPrize.type,
            currencyAmount: dbPrize.currency_amount ? parseFloat(dbPrize.currency_amount) : undefined,
            currencyName: dbPrize.currency_name,
            currencyImage: dbPrize.currency_image
        };
    }
    mapTaskFromDB(dbTask) {
        return {
            id: dbTask.id,
            title: dbTask.title,
            description: dbTask.description,
            type: dbTask.type,
            reward: parseFloat(dbTask.reward),
            rewardCurrency: dbTask.reward_currency,
            targetValue: dbTask.target_value ? parseFloat(dbTask.target_value) : undefined,
            targetUrl: dbTask.target_url,
            targetChannel: dbTask.target_channel,
            isActive: dbTask.is_active === 1,
            completedBy: dbTask.completed ? [dbTask.completed.toString()] : []
        };
    }
    mapRatingFromDB(dbRating) {
        return {
            userId: parseInt(dbRating.user_id),
            username: dbRating.username,
            avatar: dbRating.avatar,
            stars: parseFloat(dbRating.stars) || 0,
            casesOpened: parseInt(dbRating.cases_opened) || 0,
            position: parseInt(dbRating.position) || 0
        };
    }
    // Admin methods
    async getAdminStats() {
        try {
            const result = await api.adminStats();
            return result.stats;
        }
        catch (error) {
            console.error('Error getting admin stats:', error);
            return {
                totalCasesOpened: 0,
                totalTopUps: 0,
                totalPrizesWon: 0,
                totalWithdrawals: 0,
                pendingWithdrawals: 0
            };
        }
    }
    async addPrize(prize) {
        try {
            await api.adminAddPrize({
                name: prize.name,
                image: prize.image,
                type: prize.type,
                currency_amount: prize.currencyAmount,
                currency_name: prize.currencyName,
                currency_image: prize.currencyImage
            });
        }
        catch (error) {
            console.error('Error adding prize:', error);
            throw error;
        }
    }
    async addCase(caseItem) {
        try {
            await api.adminAddCase({
                name: caseItem.name,
                price: caseItem.price,
                price_type: caseItem.priceType,
                rarity: caseItem.rarity,
                image: caseItem.image,
                max_opened: caseItem.maxOpened
            });
        }
        catch (error) {
            console.error('Error adding case:', error);
            throw error;
        }
    }
    async addPromoCode(promo) {
        try {
            await api.adminAddPromo({
                code: promo.code,
                stars_reward: promo.starsReward,
                max_uses: promo.maxUses
            });
        }
        catch (error) {
            console.error('Error adding promo code:', error);
            throw error;
        }
    }
    async addTask(task) {
        try {
            await api.adminAddTask({
                title: task.title,
                description: task.description,
                type: task.type,
                reward: task.reward,
                reward_currency: task.rewardCurrency,
                target_value: task.targetValue,
                target_url: task.targetUrl,
                target_channel: task.targetChannel
            });
        }
        catch (error) {
            console.error('Error adding task:', error);
            throw error;
        }
    }
    async updateCase(caseId, updates) {
        // Would need separate API endpoint for updating cases
        // For now, just log
        console.log('Update case:', caseId, updates);
    }
    getAllPromoCodes() {
        // Would need API call
        return [];
    }
    getCurrency(currencyId) {
        // Simplified - currencies are hardcoded
        if (currencyId === 'stars') {
            return { id: 'stars', name: 'Звёзды', symbol: '⭐' };
        }
        return { id: currencyId, name: currencyId, symbol: '💎' };
    }
    getCurrentUser() {
        return this.currentUser;
    }
    setCurrentUser(user) {
        this.currentUser = user;
    }
}
export const dataStore = new DataStoreAPI();
//# sourceMappingURL=data-api.js.map