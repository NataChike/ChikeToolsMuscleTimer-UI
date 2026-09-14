import { useState } from "react";
import {
    deleteMenu,
    getMenus,
    setActiveMenu,
    type WorkoutMenu,
} from "../../../utils/menuStorage";

type ModalProps = {
    onClose: () => void;
    onSelect?: (menu: WorkoutMenu) => void;
    onEdit?: (menu: WorkoutMenu) => void;
    onCreate?: () => void;
};

export default function MenuListModal({
    onClose,
    onSelect,
    onEdit,
    onCreate,
}: ModalProps) {
    const [menus, setMenus] = useState<WorkoutMenu[]>(
        () => getMenus()
    );

    const handleDelete = (id: string) => {
        const confirmed = window.confirm(
            "このメニューを削除しますか？"
        );

        if (!confirmed) return;

        deleteMenu(id);

        setMenus((prev) =>
            prev.filter((menu) => menu.id !== id)
        );
    };

    const handleEdit = (menu: WorkoutMenu) => {
        onEdit?.(menu);
        onClose();
    };

    const handleSelect = (menu: WorkoutMenu) => {
        setActiveMenu(menu);
        onSelect?.(menu);
        onClose();
    };

    const handleCreate = () => {
        onCreate?.();
        onClose();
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
                onClick={(e) => e.stopPropagation()}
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
                            onClick={onClose}
                        />
                    </div>

                    <div className="modal-body">
                        {menus.length === 0 ? (
                            <p className="text-muted mb-0">
                                保存されているメニューはありません。
                            </p>
                        ) : (
                            <div className="list-group">
                                {menus.map((menu) => (
                                    <div
                                        key={menu.id}
                                        className="list-group-item d-flex align-items-center gap-2"
                                    >
                                        <button
                                            type="button"
                                            className="btn btn-link text-start text-decoration-none flex-grow-1 p-0"
                                            onClick={() => handleSelect(menu)}
                                        >
                                            <div className="fw-semibold">
                                                {menu.name}
                                            </div>

                                            <small className="text-muted">
                                                {menu.sets}セット /{" "}
                                                {menu.steps.length}ステップ
                                            </small>
                                        </button>

                                        <button
                                            type="button"
                                            className="ctBtn ctBtnOutlineGray ctBtnSm"
                                            onClick={() => handleEdit(menu)}
                                        >
                                            編集
                                        </button>

                                        <button
                                            type="button"
                                            className="ctBtn ctBtnOutlineRed ctBtnSm"
                                            onClick={() => handleDelete(menu.id)}
                                        >
                                            削除
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="ctBtn yellowBtn"
                            onClick={handleCreate}
                        >
                            メニュー作成
                        </button>

                        <button
                            type="button"
                            className="ctBtn grayBtn"
                            onClick={onClose}
                        >
                            閉じる
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}