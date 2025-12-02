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
export {};
//# sourceMappingURL=main.d.ts.map