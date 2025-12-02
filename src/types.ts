export interface User {
    id: number;
    username: string;
    firstName: string;
    lastName?: string;
    avatar?: string;
    balance: number;
    stars: number;
    inventory: InventoryItem[];
    referrals: number;
    referralBalance: number;
    totalStarsEarned: number;
    totalCasesOpened: number;
}

export interface InventoryItem {
    id: string;
    prizeId: string;
    prizeName: string;
    prizeImage: string;
    prizeType: 'item' | 'currency';
    currencyAmount?: number;
    currencyImage?: string;
    currencyName?: string;
    receivedAt: number;
    withdrawn: boolean;
}

export interface Case {
    id: string;
    name: string;
    price: number;
    priceType: 'stars' | 'free' | 'daily';
    rarity: 'limited' | 'rare' | 'common' | 'free';
    image: string;
    prizes: CasePrize[];
    totalOpened: number;
    maxOpened?: number; // For limited cases
    isActive: boolean;
}

export interface CasePrize {
    id: string;
    prizeId: string;
    chance: number; // Percentage
}

export interface Prize {
    id: string;
    name: string;
    image: string;
    type: 'item' | 'currency';
    currencyAmount?: number;
    currencyImage?: string;
    currencyName?: string;
}

export interface Currency {
    id: string;
    name: string;
    image: string;
    symbol: string;
}

export interface Task {
    id: string;
    title: string;
    description: string;
    type: 'invite' | 'subscribe' | 'link' | 'topup';
    reward: number;
    rewardCurrency: string;
    targetValue?: number; // For invite count, topup amount, etc.
    targetUrl?: string; // For link tasks
    targetChannel?: string; // For subscribe tasks
    isActive: boolean;
    completedBy: string[]; // User IDs who completed
}

export interface PromoCode {
    id: string;
    code: string;
    starsReward: number;
    taskReward?: string; // Task ID
    maxUses?: number;
    usedBy: string[]; // User IDs
    isActive: boolean;
}

export interface Withdrawal {
    id: string;
    userId: number;
    username: string;
    prizeId: string;
    prizeName: string;
    prizeImage: string;
    requestedAt: number;
    status: 'pending' | 'completed';
    completedAt?: number;
}

export interface RatingEntry {
    userId: number;
    username: string;
    avatar?: string;
    stars: number;
    casesOpened: number;
    position: number;
}

export interface AdminStats {
    totalCasesOpened: number;
    totalTopUps: number;
    totalPrizesWon: number;
    totalWithdrawals: number;
    pendingWithdrawals: number;
}

