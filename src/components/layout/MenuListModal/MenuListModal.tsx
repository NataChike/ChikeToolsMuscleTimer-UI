import {
    useRef,
    useState,
    type ChangeEvent,
} from "react";

import {
    deleteMenu,
    downloadMenuBackup,
    getMenus,
    importMenuBackup,
    setActiveMenu,
    type ImportMode,
    type WorkoutMenu,
} from "../../../utils/menuStorage";

type ModalProps = {
    onClose: () => void;
    onSelect?: (
        menu: WorkoutMenu
    ) => void;
    onEdit?: (
        menu: WorkoutMenu
    ) => void;
    onCreate?: () => void;
};

export default function MenuListModal({
    onClose,
    onSelect,
    onEdit,
    onCreate,
}: ModalProps) {
    const [
        menus,
        setMenus,
    ] = useState<WorkoutMenu[]>(
        () => getMenus()
    );

    const fileInputRef =
        useRef<HTMLInputElement>(
            null
        );

    const [
        importMode,
        setImportMode,
    ] =
        useState<ImportMode>(
            "merge"
        );

    /**
     * メニュー削除
     */
    const handleDelete = (
        id: string
    ) => {
        const confirmed =
            window.confirm(
                "このメニューを削除しますか？"
            );

        if (!confirmed) {
            return;
        }

        deleteMenu(id);

        setMenus((prev) =>
            prev.filter(
                (menu) =>
                    menu.id !== id
            )
        );
    };

    /**
     * 編集
     */
    const handleEdit = (
        menu: WorkoutMenu
    ) => {
        onEdit?.(menu);
        onClose();
    };

    /**
     * 選択
     */
    const handleSelect = (
        menu: WorkoutMenu
    ) => {
        setActiveMenu(menu);
        onSelect?.(menu);
        onClose();
    };

    /**
     * 新規作成
     */
    const handleCreate = () => {
        onCreate?.();
        onClose();
    };

    /**
     * バックアップ
     */
    const handleBackup = () => {
        if (menus.length === 0) {
            alert(
                "バックアップするメニューがありません。"
            );

            return;
        }

        try {
            downloadMenuBackup();
        } catch (error) {
            console.error(
                "バックアップに失敗しました:",
                error
            );

            alert(
                "バックアップファイルを作成できませんでした。"
            );
        }
    };

    /**
     * ファイル選択を開く
     */
    const handleOpenImport =
        (
            mode: ImportMode
        ) => {
            if (
                mode ===
                "replace"
            ) {
                const confirmed =
                    window.confirm(
                        "現在保存されているメニューをすべて削除し、バックアップの内容に置き換えます。\n\nよろしいですか？"
                    );

                if (
                    !confirmed
                ) {
                    return;
                }
            }

            setImportMode(mode);

            fileInputRef.current?.click();
        };

    /**
     * バックアップファイル読込
     */
    const handleFileChange =
        async (
            event: ChangeEvent<HTMLInputElement>
        ) => {
            const file =
                event.target.files?.[0];

            // 同じファイルを再度選択できるように
            event.target.value = "";

            if (!file) {
                return;
            }

            try {
                const text =
                    await file.text();

                const updatedMenus =
                    importMenuBackup(
                        text,
                        importMode
                    );

                setMenus(
                    updatedMenus
                );

                if (
                    importMode ===
                    "replace"
                ) {
                    alert(
                        `${updatedMenus.length}件のメニューを復元しました。`
                    );
                } else {
                    alert(
                        "バックアップのメニューを追加しました。"
                    );
                }
            } catch (error) {
                console.error(
                    "バックアップの復元に失敗しました:",
                    error
                );

                const message =
                    error instanceof
                    Error
                        ? error.message
                        : "バックアップファイルを読み込めませんでした。";

                alert(message);
            }
        };

    return (
        <div
            className="modal d-block"
            tabIndex={-1}
            role="dialog"
            onClick={onClose}
        >
            <div
                className="modal-dialog modal-dialog-centered"
                role="document"
                onClick={(e) =>
                    e.stopPropagation()
                }
            >
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">
                            メニュー一覧
                        </h5>

                        <button
                            type="button"
                            className="btn-close"
                            aria-label="閉じる"
                            onClick={
                                onClose
                            }
                        />
                    </div>

                    <div className="modal-body">
                        {menus.length ===
                        0 ? (
                            <p className="text-muted mb-0">
                                保存されているメニューはありません。
                            </p>
                        ) : (
                            <div className="list-group">
                                {menus.map(
                                    (
                                        menu
                                    ) => (
                                        <div
                                            key={
                                                menu.id
                                            }
                                            className="list-group-item d-flex align-items-center gap-2"
                                        >
                                            <button
                                                type="button"
                                                className="btn btn-link text-start text-decoration-none flex-grow-1 p-0"
                                                onClick={() =>
                                                    handleSelect(
                                                        menu
                                                    )
                                                }
                                            >
                                                <div className="fw-semibold">
                                                    {
                                                        menu.name
                                                    }
                                                </div>

                                                <small className="text-muted">
                                                    {
                                                        menu.sets
                                                    }
                                                    セット
                                                    {" / "}
                                                    {
                                                        menu
                                                            .steps
                                                            .length
                                                    }
                                                    ステップ
                                                </small>
                                            </button>

                                            <button
                                                type="button"
                                                className="ctBtn ctBtnOutlineGray ctBtnSm"
                                                onClick={() =>
                                                    handleEdit(
                                                        menu
                                                    )
                                                }
                                            >
                                                編集
                                            </button>

                                            <button
                                                type="button"
                                                className="ctBtn ctBtnOutlineRed ctBtnSm"
                                                onClick={() =>
                                                    handleDelete(
                                                        menu.id
                                                    )
                                                }
                                            >
                                                削除
                                            </button>
                                        </div>
                                    )
                                )}
                            </div>
                        )}

                        <hr className="my-4" />

                        <div>
                            <div className="fw-semibold mb-2">
                                バックアップ・復元
                            </div>

                            <p className="small text-muted">
                                保存したメニューをJSONファイルとして端末に保存できます。
                            </p>

                            <div className="d-grid gap-2">
                                <button
                                    type="button"
                                    className="ctBtn purpleBtn"
                                    onClick={
                                        handleBackup
                                    }
                                >
                                    メニューをバックアップ
                                </button>

                                <button
                                    type="button"
                                    className="ctBtn ctBtnOutlineGray"
                                    onClick={() =>
                                        handleOpenImport(
                                            "merge"
                                        )
                                    }
                                >
                                    バックアップから追加
                                </button>

                                <button
                                    type="button"
                                    className="ctBtn ctBtnOutlineRed"
                                    onClick={() =>
                                        handleOpenImport(
                                            "replace"
                                        )
                                    }
                                >
                                    バックアップから全復元
                                </button>
                            </div>

                            <input
                                ref={
                                    fileInputRef
                                }
                                type="file"
                                accept=".json,application/json"
                                className="d-none"
                                onChange={
                                    handleFileChange
                                }
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="ctBtn yellowBtn"
                            onClick={
                                handleCreate
                            }
                        >
                            メニュー作成
                        </button>

                        <button
                            type="button"
                            className="ctBtn grayBtn"
                            onClick={
                                onClose
                            }
                        >
                            閉じる
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}