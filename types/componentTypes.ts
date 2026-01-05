// Type definitions for component props

export type ViewType = 'dashboard' | 'scanner' | 'market' | 'longTerm' | 'news';

export type MarketStatusType = 'crisis_buy' | 'bull_pullback' | 'overheated' | 'neutral';

export interface ScanHandler {
    (e?: React.MouseEvent): void;
}

export interface ViewChangeHandler {
    (view: ViewType): void;
}
