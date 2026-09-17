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

export type ImportMode = "merge" | "replace";

type MenuBackup = {
    app: "muscle-timer";
    version: 1;
    exportedAt: string;
    menus: WorkoutMenu[];
};

const STORAGE_KEY = "muscle-timer-menus";
const ACTIVE_MENU_KEY = "muscle-timer-active-menu";

/**
 * 保存済みメニューを取得
 */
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
        console.error(
            "メニューの読み込みに失敗しました:",
            error
        );

        return [];
    }
}

/**
 * メニュー一覧を保存
 */
export function saveMenus(
    menus: WorkoutMenu[]
): void {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(menus)
        );
    } catch (error) {
        console.error(
            "メニューの保存に失敗しました:",
            error
        );
    }
}

/**
 * メニュー追加
 */
export function addMenu(
    menu: Omit<
        WorkoutMenu,
        "id" | "createdAt" | "updatedAt"
    >
): WorkoutMenu {
    const now = new Date().toISOString();

    const newMenu: WorkoutMenu = {
        ...menu,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
    };

    const menus = getMenus();

    saveMenus([
        ...menus,
        newMenu,
    ]);

    return newMenu;
}

/**
 * メニュー更新
 */
export function updateMenu(
    id: string,
    updates: Partial<
        Omit<
            WorkoutMenu,
            "id" | "createdAt"
        >
    >
): WorkoutMenu | null {
    const menus = getMenus();

    const index = menus.findIndex(
        (menu) => menu.id === id
    );

    if (index === -1) {
        return null;
    }

    const updatedMenu: WorkoutMenu = {
        ...menus[index],
        ...updates,
        id: menus[index].id,
        createdAt:
            menus[index].createdAt,
        updatedAt:
            new Date().toISOString(),
    };

    menus[index] = updatedMenu;

    saveMenus(menus);

    return updatedMenu;
}

/**
 * メニュー削除
 */
export function deleteMenu(
    id: string
): void {
    const menus = getMenus();

    saveMenus(
        menus.filter(
            (menu) =>
                menu.id !== id
        )
    );

    const activeMenu =
        getActiveMenu();

    if (activeMenu?.id === id) {
        clearActiveMenu();
    }
}

/**
 * IDからメニュー取得
 */
export function getMenu(
    id: string
): WorkoutMenu | null {
    const menus = getMenus();

    return (
        menus.find(
            (menu) =>
                menu.id === id
        ) ?? null
    );
}

/**
 * 現在タイマーに適用しているメニューを保存
 */
export function setActiveMenu(
    menu: WorkoutMenu
): void {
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
export function getActiveMenu():
    WorkoutMenu | null {
    try {
        const stored =
            localStorage.getItem(
                ACTIVE_MENU_KEY
            );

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
    localStorage.removeItem(
        ACTIVE_MENU_KEY
    );
}

/* =========================================
 * バックアップ・復元
 * ========================================= */

/**
 * Stepとして正しいデータかチェック
 */
function isValidStep(
    value: unknown
): value is Step {
    if (
        typeof value !== "object" ||
        value === null
    ) {
        return false;
    }

    const step =
        value as Record<
            string,
            unknown
        >;

    return (
        typeof step.id === "string" &&
        typeof step.name === "string" &&
        typeof step.minutes === "number" &&
        typeof step.seconds === "number" &&
        typeof step.memo === "string" &&
        typeof step.restMinutes === "number" &&
        typeof step.restSeconds === "number"
    );
}

/**
 * WorkoutMenuとして正しいデータかチェック
 */
function isValidWorkoutMenu(
    value: unknown
): value is WorkoutMenu {
    if (
        typeof value !== "object" ||
        value === null
    ) {
        return false;
    }

    const menu =
        value as Record<
            string,
            unknown
        >;

    return (
        typeof menu.id === "string" &&
        typeof menu.name === "string" &&
        typeof menu.sets === "number" &&
        typeof menu.restMinutes ===
            "number" &&
        typeof menu.restSeconds ===
            "number" &&
        Array.isArray(menu.steps) &&
        menu.steps.every(isValidStep) &&
        typeof menu.createdAt ===
            "string" &&
        typeof menu.updatedAt ===
            "string"
    );
}

/**
 * バックアップデータとして正しいかチェック
 */
function isValidBackup(
    value: unknown
): value is MenuBackup {
    if (
        typeof value !== "object" ||
        value === null
    ) {
        return false;
    }

    const backup =
        value as Record<
            string,
            unknown
        >;

    return (
        backup.app ===
            "muscle-timer" &&
        backup.version === 1 &&
        typeof backup.exportedAt ===
            "string" &&
        Array.isArray(
            backup.menus
        ) &&
        backup.menus.every(
            isValidWorkoutMenu
        )
    );
}

/**
 * バックアップJSONを作成
 */
export function createMenuBackup():
    string {
    const backup: MenuBackup = {
        app: "muscle-timer",
        version: 1,
        exportedAt:
            new Date().toISOString(),
        menus: getMenus(),
    };

    return JSON.stringify(
        backup,
        null,
        2
    );
}

/**
 * JSONバックアップファイルをダウンロード
 */
export function downloadMenuBackup():
    void {
    const json =
        createMenuBackup();

    const blob = new Blob(
        [json],
        {
            type: "application/json;charset=utf-8",
        }
    );

    const url =
        URL.createObjectURL(blob);

    const now = new Date();

    const date =
        `${now.getFullYear()}` +
        `${String(
            now.getMonth() + 1
        ).padStart(2, "0")}` +
        `${String(
            now.getDate()
        ).padStart(2, "0")}`;

    const time =
        `${String(
            now.getHours()
        ).padStart(2, "0")}` +
        `${String(
            now.getMinutes()
        ).padStart(2, "0")}`;

    const link =
        document.createElement("a");

    link.href = url;

    link.download =
        `muscle-timer-backup-${date}-${time}.json`;

    document.body.appendChild(
        link
    );

    link.click();

    link.remove();

    // click直後に破棄すると一部ブラウザで
    // 保存処理に影響する可能性があるため少し待つ
    window.setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}

/**
 * JSONバックアップを復元
 *
 * merge:
 *   現在のメニューに追加
 *
 * replace:
 *   現在のメニューを削除して全置換
 */
export function importMenuBackup(
    json: string,
    mode: ImportMode
): WorkoutMenu[] {
    let parsed: unknown;

    try {
        parsed = JSON.parse(json);
    } catch {
        throw new Error(
            "JSONファイルを読み込めませんでした。"
        );
    }

    if (!isValidBackup(parsed)) {
        throw new Error(
            "このファイルはMuscle Timerのバックアップファイルではありません。"
        );
    }

    if (mode === "replace") {
        saveMenus(parsed.menus);

        return parsed.menus;
    }

    const currentMenus =
        getMenus();

    /*
     * IDが重複すると既存メニューと
     * 区別できなくなるので、
     * 読み込んだメニューには新しいIDを付ける
     */
    const importedMenus =
        parsed.menus.map(
            (menu) => ({
                ...menu,
                id: crypto.randomUUID(),
                steps:
                    menu.steps.map(
                        (step) => ({
                            ...step,
                            id: crypto.randomUUID(),
                        })
                    ),
                updatedAt:
                    new Date().toISOString(),
            })
        );

    const merged = [
        ...currentMenus,
        ...importedMenus,
    ];

    saveMenus(merged);

    return merged;
}