import { dataStore } from './data-api';
import { User, Case, Prize, InventoryItem, Withdrawal, PromoCode, Task } from './types';

// Telegram WebApp API
declare global {
    interface Window {
        Telegram?: {
            WebApp: {
                initData: string;
                initDataUnsafe: {
                    user?: {
                        id: number;
                        first_name: string;
                        last_name?: string;
                        username?: string;
                        photo_url?: string;
                    };
                };
                ready: () => void;
                expand: () => void;
                close: () => void;
                showAlert: (message: string) => void;
                showConfirm: (message: string, callback: (confirmed: boolean) => void) => void;
                openLink: (url: string) => void;
                openTelegramLink: (url: string) => void;
                openInvoice: (url: string, callback: (status: string) => void) => void;
                MainButton: {
                    text: string;
                    color: string;
                    textColor: string;
                    isVisible: boolean;
                    isActive: boolean;
                    isProgressVisible: boolean;
                    setText: (text: string) => void;
                    onClick: (callback: () => void) => void;
                    show: () => void;
                    hide: () => void;
                    enable: () => void;
                    disable: () => void;
                    showProgress: () => void;
                    hideProgress: () => void;
                };
                BackButton: {
                    isVisible: boolean;
                    onClick: (callback: () => void) => void;
                    show: () => void;
                    hide: () => void;
                };
                HapticFeedback: {
                    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
                    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
                    selectionChanged: () => void;
                };
            };
        };
    }
}

class App {
    private currentUser: User | null = null;
    private currentPage: string = 'cases';
    private currentSort: string = 'all';
    private currentCase: Case | null = null;
    private tg = window.Telegram?.WebApp;

    constructor() {
        this.init();
    }

    async init() {
        // Initialize data store (API-based, no local init needed)
        await dataStore.init();

        // Check if running in Telegram
        if (!this.tg) {
            this.showError();
            return;
        }

        // Initialize Telegram WebApp
        this.tg.ready();
        this.tg.expand();

        // Verify user
        const userData = this.tg.initDataUnsafe.user;
        if (!userData || !userData.id) {
            this.showError();
            return;
        }

        // Get or create user
        let user = await dataStore.getUser(userData.id);
        const isNewUser = !user;
        if (!user) {
            user = await dataStore.createUser(
                userData.id,
                userData.username || `user_${userData.id}`,
                userData.first_name,
                userData.last_name,
                userData.photo_url
            );
        }
        dataStore.setCurrentUser(user);

        // Check for referral (only for new users)
        if (isNewUser) {
            // Check URL parameters for referral
            const urlParams = new URLSearchParams(window.location.search);
            const startParam = urlParams.get('start') || (this.tg.initDataUnsafe as any).start_param;
            if (startParam && startParam.startsWith('ref_')) {
                const referrerId = parseInt(startParam.replace('ref_', ''));
                if (referrerId && referrerId !== userData.id) {
                    // User came through referral link - handled by bot.php
                    // Referral bonus will be applied server-side
                }
            }
        }

        this.currentUser = user;

        // Hide loading, show app
        document.getElementById('loading-screen')?.classList.add('hidden');
        document.getElementById('app')?.classList.remove('hidden');

        // Setup event listeners
        this.setupEventListeners();

        // Load initial data
        this.loadUserData();
        await this.loadCases();
        await this.loadTasks();
        await this.loadRating();
    }

    showError() {
        document.getElementById('loading-screen')?.classList.add('hidden');
        document.getElementById('error-screen')?.classList.remove('hidden');
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = (e.currentTarget as HTMLElement).dataset?.page;
                if (page) this.navigateToPage(page);
            });
        });

        // Sort dropdown
        const sortBtn = document.getElementById('sort-btn');
        const sortMenu = document.getElementById('sort-menu');
        sortBtn?.addEventListener('click', () => {
            sortMenu?.classList.toggle('hidden');
        });

        document.querySelectorAll('.sort-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const sort = (e.currentTarget as HTMLElement).dataset.sort;
                if (sort) {
                    this.currentSort = sort;
                    document.getElementById('sort-text')!.textContent = 
                        sort === 'all' ? 'Все кейсы' :
                        sort === 'limited' ? 'Лимитированные' :
                        sort === 'rare' ? 'Редкие' :
                        'Бесплатные';
                    sortMenu?.classList.add('hidden');
                    this.loadCases();
                }
            });
        });

        // Add currency button
        document.getElementById('add-currency-btn')?.addEventListener('click', () => {
            this.showTopUpModal();
        });

        // Top-up buttons
        document.getElementById('top-up-btn')?.addEventListener('click', () => {
            this.showTopUpModal();
        });

        document.getElementById('top-up-stars-btn')?.addEventListener('click', () => {
            this.showTopUpModal();
        });

        // Top-up modal
        document.getElementById('topup-modal-close')?.addEventListener('click', () => {
            document.getElementById('topup-modal')?.classList.add('hidden');
        });

        document.getElementById('topup-submit-btn')?.addEventListener('click', () => {
            this.handleTopUp();
        });

        // Promo code
        document.getElementById('promo-btn')?.addEventListener('click', () => {
            this.activatePromoCode();
        });

        // Sell all
        document.getElementById('sell-all-btn')?.addEventListener('click', () => {
            this.sellAllItems();
        });

        // Referral
        document.getElementById('referral-invite-btn')?.addEventListener('click', () => {
            this.copyReferralLink();
        });

        document.getElementById('referral-copy-btn')?.addEventListener('click', () => {
            this.copyReferralLink();
        });

        // Case modal
        document.getElementById('case-modal-close')?.addEventListener('click', () => {
            document.getElementById('case-modal')?.classList.add('hidden');
        });

        document.getElementById('demo-btn')?.addEventListener('click', () => {
            this.openCase(true);
        });

        document.getElementById('open-case-btn')?.addEventListener('click', async () => {
            await this.openCase(false);
        });

        // Prize modal
        document.getElementById('prize-ok-btn')?.addEventListener('click', () => {
            document.getElementById('prize-modal')?.classList.add('hidden');
        });

        // Admin panel
        this.setupAdminPanel();
    }

    navigateToPage(page: string) {
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            const btnEl = btn as HTMLElement;
            btnEl.classList.remove('active');
            if (btnEl.dataset?.page === page) {
                btnEl.classList.add('active');
            }
        });

        // Update pages
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById(`${page}-page`)?.classList.add('active');

        this.currentPage = page;

        // Load page-specific data
        if (page === 'rating') {
            this.loadRating();
        } else if (page === 'tasks') {
            this.loadTasks();
        } else if (page === 'profile') {
            this.loadProfile();
        }
    }

    loadUserData() {
        if (!this.currentUser) return;

        // Update balance
        document.getElementById('balance')!.textContent = this.currentUser.balance.toFixed(2);
    }

    async loadCases() {
        const casesGrid = document.getElementById('cases-grid');
        if (!casesGrid) return;

        const cases = this.currentSort === 'all' 
            ? await dataStore.getAllCases()
            : await dataStore.getCasesByRarity(this.currentSort);

        casesGrid.innerHTML = '';

        cases.forEach(caseItem => {
            const caseCard = document.createElement('div');
            caseCard.className = 'case-card';
            caseCard.innerHTML = `
                <img src="${caseItem.image}" alt="${caseItem.name}" class="case-card-image" onerror="this.style.display='none'">
                <div class="case-card-info">
                    <div>
                        <div class="case-card-name">${caseItem.name}</div>
                        <div class="case-card-price">${caseItem.price === 0 ? 'Бесплатно' : caseItem.price + ' ⭐'}</div>
                        <div class="case-card-rarity ${caseItem.rarity}">${this.getRarityText(caseItem.rarity)}</div>
                        ${caseItem.rarity === 'limited' && caseItem.maxOpened ? 
                            `<div style="font-size: 12px; color: #ffa500; margin-top: 5px;">Осталось: ${caseItem.maxOpened - caseItem.totalOpened}</div>` : ''}
                    </div>
                </div>
            `;
            caseCard.addEventListener('click', () => {
                this.openCaseModal(caseItem);
            });
            casesGrid.appendChild(caseCard);
        });
    }

    getRarityText(rarity: string): string {
        switch (rarity) {
            case 'limited': return 'Лимитированный';
            case 'rare': return 'Редкий';
            case 'free': return 'Бесплатный';
            default: return 'Обычный';
        }
    }

    openCaseModal(caseItem: Case) {
        this.currentCase = caseItem;
        const modal = document.getElementById('case-modal');
        if (!modal) return;

        document.getElementById('case-name')!.textContent = caseItem.name;
        document.getElementById('case-price')!.textContent = 
            caseItem.price === 0 ? 'Бесплатно' : `${caseItem.price} ⭐`;

        // Load prizes preview
        const preview = document.getElementById('case-prizes-preview');
        if (preview) {
            preview.innerHTML = '<div class="prizes-preview-title">Что внутри?</div><div class="prizes-preview-grid"></div>';
            const grid = preview.querySelector('.prizes-preview-grid') as HTMLElement;
            
            // Load prizes preview - prizes come from API with full data
            caseItem.prizes.forEach((cp: any) => {
                // API returns prizes with full data in prizes array
                const prize = cp.prize_name ? {
                    id: cp.prize_id,
                    name: cp.prize_name,
                    image: cp.prize_image,
                    type: cp.prize_type
                } : null;
                
                if (prize) {
                    const item = document.createElement('div');
                    item.className = 'prize-preview-item';
                    item.innerHTML = `
                        <img src="${prize.image}" alt="${prize.name}" class="prize-preview-item-image" onerror="this.style.display='none'">
                        <div class="prize-preview-item-name">${prize.name}</div>
                        <div class="prize-preview-item-chance">${cp.chance}%</div>
                    `;
                    grid.appendChild(item);
                }
            });
        }

        modal.classList.remove('hidden');
    }

    async openCase(isDemo: boolean) {
        if (!this.currentCase || !this.currentUser) return;

        if (!isDemo) {
            const openCount = parseInt((document.getElementById('open-count') as HTMLSelectElement).value);
            const totalPrice = this.currentCase.price * openCount;

            if (this.currentCase.price > 0 && this.currentUser.stars < totalPrice) {
                this.tg?.showAlert('Недостаточно звёзд!');
                return;
            }

            // Check if limited case is available
            if (this.currentCase.rarity === 'limited' && this.currentCase.maxOpened) {
                if (this.currentCase.totalOpened >= this.currentCase.maxOpened) {
                    this.tg?.showAlert('Кейс больше недоступен!');
                    return;
                }
            }
        }

        // Animate roulette
        await this.animateRoulette(isDemo);
    }

    async animateRoulette(isDemo: boolean) {
        const container = document.getElementById('roulette-container');
        if (!container || !this.currentCase) return;

        container.innerHTML = '';

        // Create roulette items
        const items: { prize: Prize; chance: number }[] = [];
        this.currentCase.prizes.forEach(cp => {
            const prize = dataStore.getPrize(cp.prizeId);
            if (prize) {
                items.push({ prize, chance: cp.chance });
            }
        });

        // Duplicate items for smooth scrolling
        const displayItems = [...items, ...items, ...items];

        displayItems.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = 'roulette-item';
            div.innerHTML = `
                <img src="${item.prize.image}" alt="${item.prize.name}" class="roulette-item-image" onerror="this.style.display='none'">
                <div class="roulette-item-name">${item.prize.name}</div>
            `;
            container.appendChild(div);
        });

        // Animate
        const duration = isDemo ? 2000 : 3000;
        const startTime = Date.now();
        let selectedIndex = 0;

        const animate = async () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);

            // Remove previous selection
            container.querySelectorAll('.roulette-item').forEach(item => {
                item.classList.remove('selected');
            });

            // Calculate position
            const totalItems = displayItems.length;
            const position = Math.floor(easeOut * totalItems * 2) % totalItems;
            selectedIndex = position;

            const selectedItem = container.children[position] as HTMLElement;
            if (selectedItem) {
                selectedItem.classList.add('selected');
                container.scrollLeft = selectedItem.offsetLeft - container.offsetWidth / 2 + selectedItem.offsetWidth / 2;
            }

            if (progress < 1) {
                requestAnimationFrame(() => animate());
            } else {
                // Select final prize
                if (!isDemo) {
                    await this.selectPrize(items[selectedIndex % items.length].prize);
                } else {
                    this.tg?.HapticFeedback?.impactOccurred('medium');
                }
            }
        };

        animate();
    }

    async selectPrize(prize: Prize) {
        if (!this.currentCase || !this.currentUser) return;

        const openCount = parseInt((document.getElementById('open-count') as HTMLSelectElement).value);

        try {
            // Open case via API
            const result = await dataStore.openCase(this.currentUser.id, this.currentCase.id, openCount);
            
            // Refresh user data
            const updatedUser = await dataStore.getUser(this.currentUser.id);
            if (updatedUser) {
                this.currentUser = updatedUser;
                dataStore.setCurrentUser(updatedUser);
            }

            // Show prize modal
            if (result.prize) {
                const inventoryItem: InventoryItem = {
                    id: `inv_${Date.now()}`,
                    prizeId: result.prize.id,
                    prizeName: result.prize.name,
                    prizeImage: result.prize.image,
                    prizeType: result.prize.type,
                    currencyAmount: result.prize.currency_amount,
                    currencyImage: result.prize.currency_image,
                    currencyName: result.prize.currency_name,
                    receivedAt: Date.now(),
                    withdrawn: false
                };
                this.showPrizeModal(inventoryItem);
            }

            // Update UI
            this.loadUserData();
            await this.loadProfile();
            this.tg?.HapticFeedback?.notificationOccurred('success');
        } catch (error: any) {
            this.tg?.showAlert(error.message || 'Ошибка при открытии кейса');
        }
    }

    showPrizeModal(inventoryItem: InventoryItem) {
        const modal = document.getElementById('prize-modal');
        if (!modal) return;

        const prizeItem = document.getElementById('prize-item');
        if (prizeItem) {
            if (inventoryItem.prizeType === 'currency') {
                prizeItem.innerHTML = `
                    <div class="inventory-item-currency">
                        <span class="inventory-item-currency-icon">${inventoryItem.currencyImage || '💎'}</span>
                        <span class="inventory-item-currency-amount">+${inventoryItem.currencyAmount}</span>
                    </div>
                `;
            } else {
                prizeItem.innerHTML = `
                    <img src="${inventoryItem.prizeImage}" alt="${inventoryItem.prizeName}" class="prize-item-image" onerror="this.style.display='none'">
                    <div class="prize-item-name">${inventoryItem.prizeName}</div>
                `;
            }
        }

        const reward = document.getElementById('prize-reward');
        if (reward && inventoryItem.prizeType === 'currency') {
            reward.textContent = `+${inventoryItem.currencyAmount} ${inventoryItem.currencyName || ''}`;
        } else {
            reward!.textContent = '';
        }

        document.getElementById('case-modal')?.classList.add('hidden');
        modal.classList.remove('hidden');
    }

    async loadProfile() {
        if (!this.currentUser) return;
        
        // Refresh user data from API
        const user = await dataStore.getUser(this.currentUser.id);
        if (user) {
            this.currentUser = user;
            dataStore.setCurrentUser(user);
        }

        // Update profile info
        const avatar = document.getElementById('profile-avatar');
        if (avatar) {
            const initials = this.currentUser.firstName.charAt(0) + (this.currentUser.lastName?.charAt(0) || '');
            avatar.textContent = initials.toUpperCase();
            if (this.currentUser.avatar) {
                avatar.style.backgroundImage = `url(${this.currentUser.avatar})`;
                avatar.style.backgroundSize = 'cover';
            }
        }

        document.getElementById('profile-username')!.textContent = 
            `${this.currentUser.username} #${this.currentUser.id.toString().slice(-4)}`;
        document.getElementById('profile-id')!.textContent = `ID: ${this.currentUser.id}`;

        // Load inventory
        const inventoryGrid = document.getElementById('inventory-grid');
        if (inventoryGrid) {
            inventoryGrid.innerHTML = '';
            document.getElementById('inventory-count')!.textContent = 
                this.currentUser.inventory.filter(i => !i.withdrawn).length.toString();

            const activeItems = this.currentUser.inventory.filter(i => !i.withdrawn);
            activeItems.forEach(item => {
                const div = document.createElement('div');
                div.className = 'inventory-item';
                
                if (item.prizeType === 'currency') {
                    div.innerHTML = `
                        <span class="inventory-item-currency-icon">${item.currencyImage || '💎'}</span>
                        <div class="inventory-item-value">${item.currencyAmount}</div>
                    `;
                } else {
                    div.innerHTML = `
                        <img src="${item.prizeImage}" alt="${item.prizeName}" class="inventory-item-image" onerror="this.style.display='none'">
                        <div class="inventory-item-name">${item.prizeName}</div>
                    `;
                }

                div.addEventListener('click', () => {
                    this.withdrawItem(item);
                });

                inventoryGrid.appendChild(div);
            });

            // Add placeholder if less than 3 items
            while (inventoryGrid.children.length < 3) {
                const placeholder = document.createElement('div');
                placeholder.className = 'inventory-item';
                placeholder.innerHTML = '<div style="font-size: 24px; opacity: 0.3;">📦</div>';
                inventoryGrid.appendChild(placeholder);
            }
        }

        // Update referral stats
        document.getElementById('referral-balance')!.textContent = this.currentUser.referralBalance.toFixed(2);
        document.getElementById('referral-count')!.textContent = this.currentUser.referrals.toString();
    }

    async withdrawItem(item: InventoryItem) {
        if (!this.currentUser) return;

        try {
            await dataStore.withdrawItem(this.currentUser.id, item.id);
            
            // Refresh user data
            const updatedUser = await dataStore.getUser(this.currentUser.id);
            if (updatedUser) {
                this.currentUser = updatedUser;
                dataStore.setCurrentUser(updatedUser);
            }
            
            await this.loadProfile();
            
            if (item.prizeType === 'currency') {
                this.tg?.showAlert('Валюта добавлена на счёт!');
            } else {
                this.tg?.showAlert('Запрос на вывод отправлен. Администратор выдаст приз в течение дня.');
            }
        } catch (error: any) {
            this.tg?.showAlert(error.message || 'Ошибка при выводе предмета');
        }
    }

    sellAllItems() {
        if (!this.currentUser) return;

        const items = this.currentUser.inventory.filter(i => !i.withdrawn && i.prizeType === 'item');
        if (items.length === 0) {
            this.tg?.showAlert('Нет предметов для продажи!');
            return;
        }

        this.tg?.showConfirm('Продать все предметы?', (confirmed) => {
            if (confirmed) {
                items.forEach(item => {
                    item.withdrawn = true;
                });
                dataStore.updateUser(this.currentUser!.id, this.currentUser!);
                this.loadProfile();
                this.tg?.showAlert('Все предметы проданы!');
            }
        });
    }

    async activatePromoCode() {
        if (!this.currentUser) return;

        const input = document.getElementById('promo-input') as HTMLInputElement;
        const code = input.value.trim();
        if (!code) {
            this.tg?.showAlert('Введите промокод!');
            return;
        }

        try {
            const success = await dataStore.usePromoCode(this.currentUser.id, code);
            if (success) {
                // Refresh user data
                const updatedUser = await dataStore.getUser(this.currentUser.id);
                if (updatedUser) {
                    this.currentUser = updatedUser;
                    dataStore.setCurrentUser(updatedUser);
                }
                input.value = '';
                this.loadUserData();
                this.tg?.showAlert(`Промокод активирован!`);
            } else {
                this.tg?.showAlert('Промокод не найден или уже использован!');
            }
        } catch (error: any) {
            this.tg?.showAlert(error.message || 'Ошибка при активации промокода');
        }
    }

    copyReferralLink() {
        if (!this.currentUser) return;

        const link = `https://t.me/share/url?url=https://t.me/your_bot?start=ref_${this.currentUser.id}`;
        this.tg?.openLink(link);
        this.tg?.showAlert('Реферальная ссылка скопирована!');
    }

    showTopUpModal() {
        document.getElementById('topup-modal')?.classList.remove('hidden');
    }

    handleTopUp() {
        if (!this.currentUser) return;

        const amount = parseInt((document.getElementById('topup-amount-input') as HTMLInputElement).value);
        if (!amount || amount < 1) {
            this.tg?.showAlert('Введите корректную сумму!');
            return;
        }

        // In production, this would use Telegram Stars API
        // For now, simulate top-up
        this.tg?.showConfirm(`Пополнить баланс на ${amount} звёзд?`, (confirmed) => {
            if (confirmed) {
                // Simulate Telegram Stars payment
                // In production: this.tg?.openInvoice(...)
                this.currentUser!.stars += amount;
                this.currentUser!.totalStarsEarned += amount;
                // Top-ups are tracked server-side in database
                dataStore.updateUser(this.currentUser!.id, this.currentUser!);
                this.loadUserData();
                document.getElementById('topup-modal')?.classList.add('hidden');
                this.tg?.showAlert('Баланс пополнен!');
            }
        });
    }

    async loadTasks() {
        const tasksList = document.getElementById('tasks-list');
        if (!tasksList || !this.currentUser) return;

        const tasks = await dataStore.getAllTasks(this.currentUser.id);
        tasksList.innerHTML = '';

        tasks.forEach(task => {
            const isCompleted = task.completedBy.includes(this.currentUser!.id.toString());
            const progress = this.getTaskProgress(task);

            const div = document.createElement('div');
            div.className = 'task-item';
            div.innerHTML = `
                <div class="task-item-header">
                    <div class="task-item-title">${task.title}</div>
                    <div class="task-item-reward">+${task.reward} ${this.getCurrencySymbol(task.rewardCurrency)}</div>
                </div>
                <div class="task-item-description">${task.description}</div>
                ${task.type !== 'link' ? `
                    <div class="task-item-progress">
                        <div class="task-progress-bar">
                            <div class="task-progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <div style="font-size: 12px; color: #ccc; margin-top: 5px;">${this.getTaskProgressText(task, progress)}</div>
                    </div>
                ` : ''}
                <div class="task-item-actions">
                    ${isCompleted ? 
                        '<button class="task-btn secondary" disabled>Выполнено</button>' :
                        `<button class="task-btn primary" data-task-id="${task.id}">${this.getTaskButtonText(task)}</button>`
                    }
                </div>
            `;

            const btn = div.querySelector('.task-btn.primary');
            if (btn && !isCompleted) {
                btn.addEventListener('click', () => {
                    this.completeTask(task);
                });
            }

            tasksList.appendChild(div);
        });
    }

    getTaskProgress(task: Task): number {
        if (!this.currentUser) return 0;

        switch (task.type) {
            case 'invite':
                return Math.min((this.currentUser.referrals / (task.targetValue || 1)) * 100, 100);
            case 'topup':
                // Simplified - would track actual top-ups
                return 0;
            default:
                return task.completedBy.includes(this.currentUser.id.toString()) ? 100 : 0;
        }
    }

    getTaskProgressText(task: Task, progress: number): string {
        if (!this.currentUser) return '';

        switch (task.type) {
            case 'invite':
                return `${this.currentUser.referrals} / ${task.targetValue || 1} друзей`;
            case 'topup':
                return `0 / ${task.targetValue || 0} звёзд`;
            default:
                return progress === 100 ? 'Выполнено' : 'Не выполнено';
        }
    }

    getTaskButtonText(task: Task): string {
        switch (task.type) {
            case 'invite': return 'Пригласить';
            case 'subscribe': return 'Подписаться';
            case 'link': return 'Перейти';
            case 'topup': return 'Пополнить';
            default: return 'Выполнить';
        }
    }

    async completeTask(task: Task) {
        if (!this.currentUser) return;

        if (task.completedBy.includes(this.currentUser.id.toString())) {
            this.tg?.showAlert('Задание уже выполнено!');
            return;
        }

        switch (task.type) {
            case 'invite':
                if (this.currentUser.referrals < (task.targetValue || 1)) {
                    this.tg?.showAlert(`Пригласите ещё ${(task.targetValue || 1) - this.currentUser.referrals} друзей!`);
                    return;
                }
                break;
            case 'subscribe':
                if (task.targetChannel) {
                    this.tg?.openTelegramLink(`https://t.me/${task.targetChannel}`);
                    // Would need to verify subscription
                }
                break;
            case 'link':
                if (task.targetUrl) {
                    this.tg?.openLink(task.targetUrl);
                }
                break;
            case 'topup':
                this.showTopUpModal();
                return;
        }

        try {
            await dataStore.completeTask(this.currentUser.id, task.id);
            
            // Refresh user data
            const updatedUser = await dataStore.getUser(this.currentUser.id);
            if (updatedUser) {
                this.currentUser = updatedUser;
                dataStore.setCurrentUser(updatedUser);
            }
            
            await this.loadTasks();
            this.loadUserData();
            this.tg?.showAlert('Задание выполнено!');
        } catch (error: any) {
            this.tg?.showAlert(error.message || 'Ошибка при выполнении задания');
        }
    }

    getCurrencySymbol(currencyId: string): string {
        const currency = dataStore.getCurrency(currencyId);
        return currency?.symbol || '💎';
    }

    async loadRating() {
        const activeTab = document.querySelector('.rating-tab.active') as HTMLElement;
        const period = activeTab?.dataset?.period || 'week';
        const ratings = await dataStore.getRating(period as 'week' | 'all');

        // Update user rating
        const userRating = ratings.find(r => r.userId === this.currentUser?.id);
        if (userRating) {
            document.getElementById('user-rating-name')!.textContent = userRating.username;
            document.getElementById('user-rating-stars')!.textContent = `${userRating.stars} звёзд заработано`;
            document.getElementById('user-position')!.textContent = `#${userRating.position}`;
        }

        // Load top ranks
        const topRanks = document.getElementById('top-ranks');
        if (topRanks) {
            topRanks.innerHTML = '';
            const top5 = ratings.slice(0, 5);
            const rankIcons = ['💀', '🎃', '🧹', '🚬', '🐵'];
            
            top5.forEach((entry, index) => {
                const div = document.createElement('div');
                div.className = 'top-rank-item';
                div.innerHTML = `
                    <div class="top-rank-icon">${rankIcons[index] || '🏆'}</div>
                    <div class="top-rank-number">${index + 1} место</div>
                `;
                topRanks.appendChild(div);
            });
        }

        // Load rating list
        const ratingList = document.getElementById('rating-list');
        if (ratingList) {
            ratingList.innerHTML = '';
            ratings.slice(0, 10).forEach(entry => {
                const div = document.createElement('div');
                div.className = 'rating-item';
                div.innerHTML = `
                    <div class="rating-item-avatar">${entry.avatar || entry.username.charAt(0).toUpperCase()}</div>
                    <div class="rating-item-info">
                        <div class="rating-item-name">${entry.username}</div>
                        <div class="rating-item-stars">${entry.stars} звёзд заработано</div>
                    </div>
                    <div class="rating-item-position">#${entry.position}</div>
                `;
                ratingList.appendChild(div);
            });
        }

        // Rating tabs
        document.querySelectorAll('.rating-tab').forEach(tab => {
            tab.addEventListener('click', async (e) => {
                document.querySelectorAll('.rating-tab').forEach(t => t.classList.remove('active'));
                (e.currentTarget as HTMLElement).classList.add('active');
                await this.loadRating();
            });
        });
    }

    setupAdminPanel() {
        // Admin login
        document.getElementById('admin-login-btn')?.addEventListener('click', async () => {
            const username = (document.getElementById('admin-username') as HTMLInputElement).value;
            const password = (document.getElementById('admin-password') as HTMLInputElement).value;

            // Login via API
            try {
                const { api } = await import('./api');
                const result = await api.adminLogin(username, password);
                if (result.success) {
                    document.getElementById('admin-login')?.classList.add('hidden');
                    document.getElementById('admin-content')?.classList.remove('hidden');
                    await this.loadAdminContent('stats');
                } else {
                    this.tg?.showAlert('Неверный логин или пароль!');
                }
            } catch (error) {
                this.tg?.showAlert('Ошибка входа в админ панель');
            }
        });

        // Admin logout
        document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
            document.getElementById('admin-login')?.classList.remove('hidden');
            document.getElementById('admin-content')?.classList.add('hidden');
            (document.getElementById('admin-username') as HTMLInputElement).value = '';
            (document.getElementById('admin-password') as HTMLInputElement).value = '';
        });

        // Admin tabs
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', async (e) => {
                const tabName = (e.currentTarget as HTMLElement).dataset.tab;
                if (tabName) {
                    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                    (e.currentTarget as HTMLElement).classList.add('active');
                    await this.loadAdminContent(tabName);
                }
            });
        });

        // Check for admin access (add ?admin to URL)
        if (window.location.search.includes('admin')) {
            document.getElementById('admin-panel')?.classList.remove('hidden');
            document.getElementById('app')?.classList.add('hidden');
        }
    }

    async loadAdminContent(tab: string) {
        const content = document.getElementById('admin-tab-content');
        if (!content) return;

        switch (tab) {
            case 'stats':
                await this.loadAdminStats(content);
                break;
            case 'cases':
                await this.loadAdminCases(content);
                break;
            case 'prizes':
                await this.loadAdminPrizes(content);
                break;
            case 'promocodes':
                this.loadAdminPromoCodes(content);
                break;
            case 'tasks':
                await this.loadAdminTasks(content);
                break;
            case 'withdrawals':
                await this.loadAdminWithdrawals(content);
                break;
        }
    }

    async loadAdminStats(container: HTMLElement) {
        const stats = await dataStore.getAdminStats();
        container.innerHTML = `
            <div class="admin-stats">
                <div class="admin-stat-card">
                    <div class="admin-stat-label">Открыто кейсов</div>
                    <div class="admin-stat-value">${stats.totalCasesOpened}</div>
                </div>
                <div class="admin-stat-card">
                    <div class="admin-stat-label">Пополнений</div>
                    <div class="admin-stat-value">${stats.totalTopUps}</div>
                </div>
                <div class="admin-stat-card">
                    <div class="admin-stat-label">Выиграно призов</div>
                    <div class="admin-stat-value">${stats.totalPrizesWon}</div>
                </div>
                <div class="admin-stat-card">
                    <div class="admin-stat-label">Запросов на вывод</div>
                    <div class="admin-stat-value">${stats.totalWithdrawals}</div>
                </div>
                <div class="admin-stat-card">
                    <div class="admin-stat-label">Ожидают выдачи</div>
                    <div class="admin-stat-value">${stats.pendingWithdrawals}</div>
                </div>
            </div>
        `;
    }

    async loadAdminCases(container: HTMLElement) {
        const cases = await dataStore.getAllCases();
        container.innerHTML = `
            <button class="admin-btn" id="add-case-btn">Добавить кейс</button>
            <div class="admin-list" id="admin-cases-list"></div>
        `;

        const list = document.getElementById('admin-cases-list');
        if (list) {
            cases.forEach(caseItem => {
                const div = document.createElement('div');
                div.className = 'admin-list-item';
                const totalChance = caseItem.prizes.reduce((sum, p) => sum + p.chance, 0);
                div.innerHTML = `
                    <div class="admin-list-item-info">
                        <div><strong>${caseItem.name}</strong></div>
                        <div>Цена: ${caseItem.price} ${caseItem.priceType === 'stars' ? '⭐' : 'Бесплатно'}</div>
                        <div>Редкость: ${this.getRarityText(caseItem.rarity)}</div>
                        <div>Открыто: ${caseItem.totalOpened}${caseItem.maxOpened ? ` / ${caseItem.maxOpened}` : ''}</div>
                        <div>Призов: ${caseItem.prizes.length} (${totalChance}%) ${totalChance !== 100 ? '<span style="color: red;">⚠️ Не 100%</span>' : ''}</div>
                        <div style="font-size: 12px; color: #ccc; margin-top: 5px;">
                            ${caseItem.prizes.map(cp => {
                                const prize = dataStore.getPrize(cp.prizeId);
                                return prize ? `${prize.name} (${cp.chance}%)` : '';
                            }).filter(Boolean).join(', ')}
                        </div>
                    </div>
                    <div class="admin-list-item-actions">
                        <button class="admin-btn secondary" data-case-id="${caseItem.id}" data-action="edit">Редактировать</button>
                        <button class="admin-btn secondary" data-case-id="${caseItem.id}" data-action="add-prize">Добавить приз</button>
                    </div>
                `;
                
                div.querySelector('[data-action="edit"]')?.addEventListener('click', async () => {
                    await this.editCase(caseItem);
                });
                
                div.querySelector('[data-action="add-prize"]')?.addEventListener('click', async () => {
                    await this.addPrizeToCase(caseItem);
                });
                
                list.appendChild(div);
            });
        }

        document.getElementById('add-case-btn')?.addEventListener('click', async () => {
            await this.showAddCaseForm();
        });
    }

    async loadAdminPrizes(container: HTMLElement) {
        const prizes = await dataStore.getAllPrizes();
        container.innerHTML = `
            <button class="admin-btn" id="add-prize-btn">Добавить приз</button>
            <div class="admin-list" id="admin-prizes-list"></div>
        `;

        const list = document.getElementById('admin-prizes-list');
        if (list) {
            prizes.forEach(prize => {
                const div = document.createElement('div');
                div.className = 'admin-list-item';
                div.innerHTML = `
                    <div class="admin-list-item-info">
                        <div><strong>${prize.name}</strong></div>
                        <div>Тип: ${prize.type === 'item' ? 'Предмет' : 'Валюта'}</div>
                        ${prize.type === 'currency' ? `<div>Сумма: ${prize.currencyAmount} ${prize.currencyName}</div>` : ''}
                    </div>
                `;
                list.appendChild(div);
            });
        }

        document.getElementById('add-prize-btn')?.addEventListener('click', async () => {
            await this.showAddPrizeForm();
        });
    }

    async loadAdminPromoCodes(container: HTMLElement) {
        // Would need API endpoint for getting all promo codes
        const codes: PromoCode[] = [];
        container.innerHTML = `
            <button class="admin-btn" id="add-promo-btn">Создать промокод</button>
            <div class="admin-list" id="admin-promos-list"></div>
        `;

        const list = document.getElementById('admin-promos-list');
        if (list) {
            codes.forEach(promo => {
                const div = document.createElement('div');
                div.className = 'admin-list-item';
                div.innerHTML = `
                    <div class="admin-list-item-info">
                        <div><strong>${promo.code}</strong></div>
                        <div>Награда: ${promo.starsReward} ⭐</div>
                        <div>Использовано: ${promo.usedBy.length}${promo.maxUses ? ` / ${promo.maxUses}` : ''}</div>
                        <div>Статус: ${promo.isActive ? 'Активен' : 'Неактивен'}</div>
                    </div>
                `;
                list.appendChild(div);
            });
        }

        document.getElementById('add-promo-btn')?.addEventListener('click', async () => {
            await this.showAddPromoForm();
        });
    }

    async loadAdminTasks(container: HTMLElement) {
        if (!this.currentUser) return;
        const tasks = await dataStore.getAllTasks(this.currentUser.id);
        container.innerHTML = `
            <button class="admin-btn" id="add-task-btn">Добавить задание</button>
            <div class="admin-list" id="admin-tasks-list"></div>
        `;

        const list = document.getElementById('admin-tasks-list');
        if (list) {
            tasks.forEach(task => {
                const div = document.createElement('div');
                div.className = 'admin-list-item';
                div.innerHTML = `
                    <div class="admin-list-item-info">
                        <div><strong>${task.title}</strong></div>
                        <div>Тип: ${this.getTaskTypeText(task.type)}</div>
                        <div>Награда: ${task.reward} ${this.getCurrencySymbol(task.rewardCurrency)}</div>
                        <div>Выполнили: ${task.completedBy.length}</div>
                        <div>Статус: ${task.isActive ? 'Активно' : 'Неактивно'}</div>
                    </div>
                `;
                list.appendChild(div);
            });
        }

        document.getElementById('add-task-btn')?.addEventListener('click', async () => {
            await this.showAddTaskForm();
        });
    }

    getTaskTypeText(type: string): string {
        switch (type) {
            case 'invite': return 'Пригласить друзей';
            case 'subscribe': return 'Подписаться';
            case 'link': return 'Перейти по ссылке';
            case 'topup': return 'Пополнить счёт';
            default: return type;
        }
    }

    async loadAdminWithdrawals(container: HTMLElement) {
        try {
            const { api } = await import('./api');
            const result = await api.adminGetWithdrawals('pending');
            const withdrawals = result.withdrawals || [];
            container.innerHTML = `
                <h3>Ожидающие выдачи (${withdrawals.length})</h3>
                <div class="admin-list" id="admin-withdrawals-list"></div>
            `;

            const list = document.getElementById('admin-withdrawals-list');
            if (list) {
                if (withdrawals.length === 0) {
                    list.innerHTML = '<div style="text-align: center; padding: 20px; color: #ccc;">Нет запросов на вывод</div>';
                } else {
                    withdrawals.forEach((withdrawal: any) => {
                        const div = document.createElement('div');
                        div.className = 'withdrawal-item';
                        div.innerHTML = `
                            <div class="withdrawal-item-header">
                                <div class="withdrawal-item-user">${withdrawal.username} (ID: ${withdrawal.user_id})</div>
                                <div style="font-size: 12px; color: #ccc;">${new Date(withdrawal.requested_at).toLocaleString('ru')}</div>
                            </div>
                            <div class="withdrawal-item-prize">
                                <img src="${withdrawal.prize_image}" alt="${withdrawal.prize_name}" style="width: 50px; height: 50px; object-fit: contain; margin-right: 10px;">
                                <span>${withdrawal.prize_name}</span>
                            </div>
                            <div class="withdrawal-item-actions">
                                <button class="admin-btn" data-withdrawal-id="${withdrawal.id}">Выдано</button>
                            </div>
                        `;

                        const btn = div.querySelector('.admin-btn');
                        btn?.addEventListener('click', async () => {
                            try {
                                const { api } = await import('./api');
                                await api.adminCompleteWithdrawal(withdrawal.id);
                                await this.loadAdminWithdrawals(container);
                                this.tg?.showAlert('Приз отмечен как выданный!');
                            } catch (error) {
                                this.tg?.showAlert('Ошибка при обновлении статуса');
                            }
                        });

                        list.appendChild(div);
                    });
                }
            }
        } catch (error) {
            container.innerHTML = '<div style="text-align: center; padding: 20px; color: #f00;">Ошибка загрузки запросов на вывод</div>';
        }
    }

    async showAddCaseForm() {
        const form = prompt('Добавить кейс:\nФормат: название|цена|тип(stars/free/daily)|редкость(limited/rare/common/free)|url_картинки|лимит(опционально)\nПример: Новый кейс|1|stars|rare|📦|50');
        if (form) {
            const parts = form.split('|');
            if (parts.length >= 5) {
                const newCase: Case = {
                    id: `case_${Date.now()}`,
                    name: parts[0],
                    price: parseFloat(parts[1]) || 0,
                    priceType: parts[2] as 'stars' | 'free' | 'daily',
                    rarity: parts[3] as 'limited' | 'rare' | 'common' | 'free',
                    image: parts[4],
                    prizes: [],
                    totalOpened: 0,
                    maxOpened: parts[5] ? parseInt(parts[5]) : undefined,
                    isActive: true
                };
                try {
                    await dataStore.addCase(newCase);
                    await this.loadAdminCases(document.getElementById('admin-tab-content')!);
                    this.tg?.showAlert('Кейс добавлен!');
                } catch (error: any) {
                    this.tg?.showAlert(error.message || 'Ошибка при добавлении кейса');
                }
            }
        }
    }

    async showAddPrizeForm() {
        const form = prompt('Добавить приз:\nФормат: название|тип(item/currency)|url_картинки|сумма(для валюты)\nПример: Золотое кольцо|item|💍|0');
        if (form) {
            const parts = form.split('|');
            if (parts.length >= 3) {
                const prize: Prize = {
                    id: `prize_${Date.now()}`,
                    name: parts[0],
                    type: parts[1] as 'item' | 'currency',
                    image: parts[2],
                    currencyAmount: parts[1] === 'currency' ? parseFloat(parts[3] || '0') : undefined,
                    currencyName: parts[1] === 'currency' ? 'Алмазы' : undefined,
                    currencyImage: parts[1] === 'currency' ? '💎' : undefined
                };
                try {
                    await dataStore.addPrize(prize);
                    await this.loadAdminPrizes(document.getElementById('admin-tab-content')!);
                    this.tg?.showAlert('Приз добавлен!');
                } catch (error: any) {
                    this.tg?.showAlert(error.message || 'Ошибка при добавлении приза');
                }
            }
        }
    }

    async showAddPromoForm() {
        const form = prompt('Создать промокод:\nФормат: код|звёзды|макс_использований\nПример: PROMO2024|100|10');
        if (form) {
            const parts = form.split('|');
            if (parts.length >= 2) {
                const promo: PromoCode = {
                    id: `promo_${Date.now()}`,
                    code: parts[0].toUpperCase(),
                    starsReward: parseInt(parts[1]) || 0,
                    maxUses: parts[2] ? parseInt(parts[2]) : undefined,
                    usedBy: [],
                    isActive: true
                };
                try {
                    await dataStore.addPromoCode(promo);
                    this.loadAdminPromoCodes(document.getElementById('admin-tab-content')!);
                    this.tg?.showAlert('Промокод создан!');
                } catch (error: any) {
                    this.tg?.showAlert(error.message || 'Ошибка при создании промокода');
                }
            }
        }
    }

    async showAddTaskForm() {
        const form = prompt('Добавить задание:\nФормат: название|описание|тип(invite/subscribe/link/topup)|награда|валюта|цель\nПример: Пригласи друзей|Пригласи 5 друзей|invite|50|stars|5');
        if (form) {
            const parts = form.split('|');
            if (parts.length >= 5) {
                const task: Task = {
                    id: `task_${Date.now()}`,
                    title: parts[0],
                    description: parts[1],
                    type: parts[2] as 'invite' | 'subscribe' | 'link' | 'topup',
                    reward: parseFloat(parts[3]) || 0,
                    rewardCurrency: parts[4] || 'stars',
                    targetValue: parts[5] ? parseFloat(parts[5]) : undefined,
                    targetUrl: parts[2] === 'link' ? parts[5] : undefined,
                    targetChannel: parts[2] === 'subscribe' ? parts[5] : undefined,
                    isActive: true,
                    completedBy: []
                };
                try {
                    await dataStore.addTask(task);
                    await this.loadAdminTasks(document.getElementById('admin-tab-content')!);
                    this.tg?.showAlert('Задание добавлено!');
                } catch (error: any) {
                    this.tg?.showAlert(error.message || 'Ошибка при добавлении задания');
                }
            }
        }
    }

    async editCase(caseItem: Case) {
        const form = prompt(`Редактировать кейс:\nФормат: название|цена|тип|редкость|url_картинки|лимит\nТекущие значения:\n${caseItem.name}|${caseItem.price}|${caseItem.priceType}|${caseItem.rarity}|${caseItem.image}|${caseItem.maxOpened || ''}`);
        if (form) {
            const parts = form.split('|');
            if (parts.length >= 5) {
                try {
                    await dataStore.updateCase(caseItem.id, {
                        name: parts[0],
                        price: parseFloat(parts[1]) || 0,
                        priceType: parts[2] as 'stars' | 'free' | 'daily',
                        rarity: parts[3] as 'limited' | 'rare' | 'common' | 'free',
                        image: parts[4],
                        maxOpened: parts[5] ? parseInt(parts[5]) : undefined
                    });
                    await this.loadAdminCases(document.getElementById('admin-tab-content')!);
                    this.tg?.showAlert('Кейс обновлён!');
                } catch (error: any) {
                    this.tg?.showAlert(error.message || 'Ошибка при обновлении кейса');
                }
            }
        }
    }

    async addPrizeToCase(caseItem: Case) {
        const prizes = await dataStore.getAllPrizes();
        const prizeList = prizes.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
        const prizeNum = prompt(`Выберите приз (номер):\n${prizeList}\n\nИли введите: номер|шанс%\nПример: 1|25`);
        if (prizeNum) {
            if (prizeNum.includes('|')) {
                const parts = prizeNum.split('|');
                const prizeIndex = parseInt(parts[0]) - 1;
                const chance = parseFloat(parts[1]);
                if (prizeIndex >= 0 && prizeIndex < prizes.length && chance > 0) {
                    const prize = prizes[prizeIndex];
                    const totalChance = caseItem.prizes.reduce((sum: number, p: any) => sum + p.chance, 0);
                    if (totalChance + chance > 100) {
                        this.tg?.showAlert(`Сумма шансов превысит 100%! Текущая сумма: ${totalChance}%`);
                        return;
                    }
                    try {
                        const { api } = await import('./api');
                        await api.adminAddPrizeToCase({
                            case_id: caseItem.id,
                            prize_id: prize.id,
                            chance: chance
                        });
                        await this.loadAdminCases(document.getElementById('admin-tab-content')!);
                        this.tg?.showAlert('Приз добавлен в кейс!');
                    } catch (error: any) {
                        this.tg?.showAlert(error.message || 'Ошибка при добавлении приза в кейс');
                    }
                }
            } else {
                this.tg?.showAlert('Используйте формат: номер|шанс%\nПример: 1|25');
            }
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new App();
    });
} else {
    new App();
}

