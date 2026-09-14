import type { Step } from "../components/layout/StepCard/StepCard";

export type WorkoutMenu = {
    id: string;
    name: string;
    sets: number;
    restMinutes: number;
    restSeconds: number;
    steps: Step[];
    createdAt: string;
    updatedAt: string;
};

const STORAGE_KEY = "muscle-timer-menus";
const ACTIVE_MENU_KEY = "muscle-timer-active-menu";

export function getMenus(): WorkoutMenu[] {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) {
            return [];
        }

        const menus = JSON.parse(stored);

        if (!Array.isArray(menus)) {
            return [];
        }

        return menus;
    } catch (error) {
        console.error("メニューの読み込みに失敗しました:", error);
        return [];
    }
}

export function saveMenus(menus: WorkoutMenu[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(menus));
    } catch (error) {
        console.error("メニューの保存に失敗しました:", error);
    }
}

export function addMenu(
    menu: Omit<WorkoutMenu, "id" | "createdAt" | "updatedAt">
): WorkoutMenu {
    const now = new Date().toISOString();

    const newMenu: WorkoutMenu = {
        ...menu,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
    };

    const menus = getMenus();

    saveMenus([...menus, newMenu]);

    return newMenu;
}

export function updateMenu(
    id: string,
    updates: Partial<Omit<WorkoutMenu, "id" | "createdAt">>
): WorkoutMenu | null {
    const menus = getMenus();

    const index = menus.findIndex((menu) => menu.id === id);

    if (index === -1) {
        return null;
    }

    const updatedMenu: WorkoutMenu = {
        ...menus[index],
        ...updates,
        id: menus[index].id,
        createdAt: menus[index].createdAt,
        updatedAt: new Date().toISOString(),
    };

    menus[index] = updatedMenu;

    saveMenus(menus);

    return updatedMenu;
}

export function deleteMenu(id: string): void {
    const menus = getMenus();

    saveMenus(
        menus.filter((menu) => menu.id !== id)
    );

    // 現在適用中のメニューが削除された場合は解除
    const activeMenu = getActiveMenu();

    if (activeMenu?.id === id) {
        clearActiveMenu();
    }
}

export function getMenu(id: string): WorkoutMenu | null {
    const menus = getMenus();

    return menus.find((menu) => menu.id === id) ?? null;
}

/**
 * 現在タイマーに適用しているメニューを保存
 */
export function setActiveMenu(menu: WorkoutMenu): void {
    try {
        localStorage.setItem(
            ACTIVE_MENU_KEY,
            JSON.stringify(menu)
        );
    } catch (error) {
        console.error(
            "適用メニューの保存に失敗しました:",
            error
        );
    }
}

/**
 * 現在タイマーに適用しているメニューを取得
 */
export function getActiveMenu(): WorkoutMenu | null {
    try {
        const stored = localStorage.getItem(ACTIVE_MENU_KEY);

        if (!stored) {
            return null;
        }

        return JSON.parse(stored);
    } catch (error) {
        console.error(
            "適用メニューの読み込みに失敗しました:",
            error
        );

        return null;
    }
}

/**
 * 現在適用中のメニューを解除
 */
export function clearActiveMenu(): void {
    localStorage.removeItem(ACTIVE_MENU_KEY);
}