import { User, Case, Prize, Currency, Task, PromoCode, Withdrawal, RatingEntry, AdminStats } from './types';

// In-memory storage (in production, this would be a database)
class DataStore {
    users: Map<number, User> = new Map();
    cases: Map<string, Case> = new Map();
    prizes: Map<string, Prize> = new Map();
    currencies: Map<string, Currency> = new Map();
    tasks: Map<string, Task> = new Map();
    promoCodes: Map<string, PromoCode> = new Map();
    withdrawals: Map<string, Withdrawal> = new Map();
    caseOpenings: Array<{ userId: number; caseId: string; timestamp: number }> = [];
    topUps: Array<{ userId: number; amount: number; timestamp: number }> = [];

    // Initialize with default data
    init() {
        // Default currency
        this.currencies.set('stars', {
            id: 'stars',
            name: 'Звёзды',
            image: '⭐',
            symbol: '⭐'
        });

        this.currencies.set('diamonds', {
            id: 'diamonds',
            name: 'Алмазы',
            image: '💎',
            symbol: '💎'
        });

        // Default prizes
        const defaultPrizes: Prize[] = [
            { id: 'prize1', name: 'Золотое кольцо', image: '💍', type: 'item' },
            { id: 'prize2', name: 'Розовый мишка', image: '🧸', type: 'item' },
            { id: 'prize3', name: 'Зеленая зелье', image: '🧪', type: 'item' },
            { id: 'prize4', name: 'Розовое зелье', image: '🧪', type: 'item' },
            { id: 'prize5', name: 'Черная шляпа', image: '🎩', type: 'item' },
            { id: 'prize6', name: 'Фиолетовый шар', image: '🔮', type: 'item' },
        ];

        defaultPrizes.forEach(prize => {
            this.prizes.set(prize.id, prize);
        });

        // Default cases
        const defaultCases: Case[] = [
            {
                id: 'case1',
                name: 'Базовый кейс',
                price: 0.1,
                priceType: 'stars',
                rarity: 'common',
                image: '📦',
                prizes: [
                    { id: 'cp1', prizeId: 'prize1', chance: 20 },
                    { id: 'cp2', prizeId: 'prize2', chance: 20 },
                    { id: 'cp3', prizeId: 'prize3', chance: 20 },
                    { id: 'cp4', prizeId: 'prize4', chance: 20 },
                    { id: 'cp5', prizeId: 'prize5', chance: 10 },
                    { id: 'cp6', prizeId: 'prize6', chance: 10 },
                ],
                totalOpened: 0,
                isActive: true
            },
            {
                id: 'case2',
                name: 'Редкий кейс',
                price: 0.5,
                priceType: 'stars',
                rarity: 'rare',
                image: '📦',
                prizes: [
                    { id: 'cp7', prizeId: 'prize1', chance: 30 },
                    { id: 'cp8', prizeId: 'prize2', chance: 30 },
                    { id: 'cp9', prizeId: 'prize3', chance: 20 },
                    { id: 'cp10', prizeId: 'prize4', chance: 20 },
                ],
                totalOpened: 0,
                isActive: true
            },
            {
                id: 'case3',
                name: 'Лимитированный кейс',
                price: 1,
                priceType: 'stars',
                rarity: 'limited',
                image: '📦',
                prizes: [
                    { id: 'cp11', prizeId: 'prize1', chance: 50 },
                    { id: 'cp12', prizeId: 'prize2', chance: 50 },
                ],
                totalOpened: 0,
                maxOpened: 100,
                isActive: true
            },
            {
                id: 'case4',
                name: 'Бесплатный кейс',
                price: 0,
                priceType: 'free',
                rarity: 'free',
                image: '📦',
                prizes: [
                    { id: 'cp13', prizeId: 'prize5', chance: 50 },
                    { id: 'cp14', prizeId: 'prize6', chance: 50 },
                ],
                totalOpened: 0,
                isActive: true
            }
        ];

        defaultCases.forEach(caseItem => {
            this.cases.set(caseItem.id, caseItem);
        });

        // Load from localStorage if available
        this.loadFromStorage();
    }

    // User methods
    getUser(userId: number): User | undefined {
        return this.users.get(userId);
    }

    createUser(userId: number, username: string, firstName: string, lastName?: string, avatar?: string): User {
        const user: User = {
            id: userId,
            username,
            firstName,
            lastName,
            avatar,
            balance: 0,
            stars: 0,
            inventory: [],
            referrals: 0,
            referralBalance: 0,
            totalStarsEarned: 0,
            totalCasesOpened: 0
        };
        this.users.set(userId, user);
        this.saveToStorage();
        return user;
    }

    updateUser(userId: number, updates: Partial<User>): void {
        const user = this.users.get(userId);
        if (user) {
            Object.assign(user, updates);
            this.saveToStorage();
        }
    }

    // Case methods
    getCase(caseId: string): Case | undefined {
        return this.cases.get(caseId);
    }

    getAllCases(): Case[] {
        return Array.from(this.cases.values());
    }

    getCasesByRarity(rarity: string): Case[] {
        if (rarity === 'all') return this.getAllCases();
        return this.getAllCases().filter(c => c.rarity === rarity);
    }

    addCase(caseItem: Case): void {
        this.cases.set(caseItem.id, caseItem);
        this.saveToStorage();
    }

    updateCase(caseId: string, updates: Partial<Case>): void {
        const caseItem = this.cases.get(caseId);
        if (caseItem) {
            Object.assign(caseItem, updates);
            this.saveToStorage();
        }
    }

    // Prize methods
    getPrize(prizeId: string): Prize | undefined {
        return this.prizes.get(prizeId);
    }

    getAllPrizes(): Prize[] {
        return Array.from(this.prizes.values());
    }

    addPrize(prize: Prize): void {
        this.prizes.set(prize.id, prize);
        this.saveToStorage();
    }

    // Currency methods
    getCurrency(currencyId: string): Currency | undefined {
        return this.currencies.get(currencyId);
    }

    getAllCurrencies(): Currency[] {
        return Array.from(this.currencies.values());
    }

    addCurrency(currency: Currency): void {
        this.currencies.set(currency.id, currency);
        this.saveToStorage();
    }

    // Task methods
    getTask(taskId: string): Task | undefined {
        return this.tasks.get(taskId);
    }

    getAllTasks(): Task[] {
        return Array.from(this.tasks.values()).filter(t => t.isActive);
    }

    addTask(task: Task): void {
        this.tasks.set(task.id, task);
        this.saveToStorage();
    }

    updateTask(taskId: string, updates: Partial<Task>): void {
        const task = this.tasks.get(taskId);
        if (task) {
            Object.assign(task, updates);
            this.saveToStorage();
        }
    }

    // Promo code methods
    getPromoCode(code: string): PromoCode | undefined {
        return Array.from(this.promoCodes.values()).find(p => p.code.toLowerCase() === code.toLowerCase() && p.isActive);
    }

    getAllPromoCodes(): PromoCode[] {
        return Array.from(this.promoCodes.values());
    }

    addPromoCode(promoCode: PromoCode): void {
        this.promoCodes.set(promoCode.id, promoCode);
        this.saveToStorage();
    }

    usePromoCode(code: string, userId: number): boolean {
        const promoCode = this.getPromoCode(code);
        if (!promoCode) return false;
        if (promoCode.maxUses && promoCode.usedBy.length >= promoCode.maxUses) return false;
        if (promoCode.usedBy.includes(userId.toString())) return false;

        promoCode.usedBy.push(userId.toString());
        this.saveToStorage();
        return true;
    }

    // Withdrawal methods
    getAllWithdrawals(): Withdrawal[] {
        return Array.from(this.withdrawals.values());
    }

    getPendingWithdrawals(): Withdrawal[] {
        return Array.from(this.withdrawals.values()).filter(w => w.status === 'pending');
    }

    addWithdrawal(withdrawal: Withdrawal): void {
        this.withdrawals.set(withdrawal.id, withdrawal);
        this.saveToStorage();
    }

    completeWithdrawal(withdrawalId: string): void {
        const withdrawal = this.withdrawals.get(withdrawalId);
        if (withdrawal) {
            withdrawal.status = 'completed';
            withdrawal.completedAt = Date.now();
            this.saveToStorage();
        }
    }

    // Statistics
    getAdminStats(): AdminStats {
        return {
            totalCasesOpened: this.caseOpenings.length,
            totalTopUps: this.topUps.length,
            totalPrizesWon: Array.from(this.users.values()).reduce((sum, u) => sum + u.inventory.length, 0),
            totalWithdrawals: this.withdrawals.size,
            pendingWithdrawals: this.getPendingWithdrawals().length
        };
    }

    getRating(period: 'week' | 'all'): RatingEntry[] {
        const now = Date.now();
        const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

        const users = Array.from(this.users.values());
        const ratings: RatingEntry[] = users.map(user => {
            let stars = user.totalStarsEarned;
            let casesOpened = user.totalCasesOpened;

            if (period === 'week') {
                // Filter by week (simplified - in production would track timestamps)
                stars = Math.floor(stars * 0.3); // Approximation
                casesOpened = Math.floor(casesOpened * 0.3);
            }

            return {
                userId: user.id,
                username: user.username,
                avatar: user.avatar,
                stars,
                casesOpened,
                position: 0
            };
        });

        ratings.sort((a, b) => {
            if (b.stars !== a.stars) return b.stars - a.stars;
            return b.casesOpened - a.casesOpened;
        });

        ratings.forEach((entry, index) => {
            entry.position = index + 1;
        });

        return ratings;
    }

    // Storage
    saveToStorage(): void {
        try {
            const data = {
                users: Array.from(this.users.entries()),
                cases: Array.from(this.cases.entries()),
                prizes: Array.from(this.prizes.entries()),
                currencies: Array.from(this.currencies.entries()),
                tasks: Array.from(this.tasks.entries()),
                promoCodes: Array.from(this.promoCodes.entries()),
                withdrawals: Array.from(this.withdrawals.entries()),
                caseOpenings: this.caseOpenings,
                topUps: this.topUps
            };
            localStorage.setItem('giftRouletteData', JSON.stringify(data));
        } catch (e) {
            console.error('Failed to save to storage:', e);
        }
    }

    loadFromStorage(): void {
        try {
            const dataStr = localStorage.getItem('giftRouletteData');
            if (!dataStr) return;

            const data = JSON.parse(dataStr);
            if (data.users) this.users = new Map(data.users);
            if (data.cases) this.cases = new Map(data.cases);
            if (data.prizes) this.prizes = new Map(data.prizes);
            if (data.currencies) this.currencies = new Map(data.currencies);
            if (data.tasks) this.tasks = new Map(data.tasks);
            if (data.promoCodes) this.promoCodes = new Map(data.promoCodes);
            if (data.withdrawals) this.withdrawals = new Map(data.withdrawals);
            if (data.caseOpenings) this.caseOpenings = data.caseOpenings;
            if (data.topUps) this.topUps = data.topUps;
        } catch (e) {
            console.error('Failed to load from storage:', e);
        }
    }
}

export const dataStore = new DataStore();

