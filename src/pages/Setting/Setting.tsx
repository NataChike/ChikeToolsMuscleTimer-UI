import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import TimerForm, {
    type TimerFormValues,
} from "../../components/layout/TimerForm/TimerForm";
import MenuListModal from "../../components/layout/MenuListModal/MenuListModal";
import {
    addMenu,
    setActiveMenu,
    updateMenu,
    type WorkoutMenu,
} from "../../utils/menuStorage";


export default function Setting() {
    const navigate = useNavigate();
    const location = useLocation();

    const editMenu = location.state?.editMenu as WorkoutMenu | undefined;
    const [
        isMenuListModalOpen,
        setIsMenuListModalOpen,
    ] = useState(false);

const [timerValues, setTimerValues] =
    useState<TimerFormValues>({
        name: "",
        sets: 1,
        restMinutes: 0,
        restSeconds: 0,
        steps: [],
    });

    const [formKey, setFormKey] = useState(0);

    useEffect(() => {
        if (editMenu) {
            setTimerValues({
                name: editMenu.name,
                sets: editMenu.sets,
                restMinutes: editMenu.restMinutes,
                restSeconds: editMenu.restSeconds,
                steps: editMenu.steps,
            });
        } else {
            setTimerValues({
                name: "",
                sets: 1,
                restMinutes: 0,
                restSeconds: 0,
                steps: [],
            });
        }
    }, [editMenu?.id]);

    /**
     * 現在の設定をタイマーへ適用
     */
    const handleApplyTimer = () => {
        if (!timerValues.name.trim()) {
            alert("ワークアウト名を入力してください。");
            return;
        }

        if (timerValues.steps.length === 0) {
            alert("ステップを1つ以上追加してください。");
            return;
        }

        const menu = {
            id: "temporary",
            name: timerValues.name.trim(),
            sets: timerValues.sets,
            restMinutes: timerValues.restMinutes,
            restSeconds: timerValues.restSeconds,
            steps: timerValues.steps,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        setActiveMenu(menu);

        navigate("/");
    };

    /**
     * メニュー一覧から選択したメニューを
     * 設定フォームへ反映
     */
    const handleSelectMenu = (menu: WorkoutMenu) => {
        setTimerValues({
            name: menu.name,
            sets: menu.sets,
            restMinutes: menu.restMinutes,
            restSeconds: menu.restSeconds,
            steps: menu.steps,
        });

        setFormKey((prev) => prev + 1);
        setIsMenuListModalOpen(false);
    };

    /**
     * 現在の設定をメニューとして保存
     */
    const handleSaveMenu = () => {
        if (!timerValues.name.trim()) {
            alert("ワークアウト名を入力してください。");
            return;
        }

        if (timerValues.steps.length === 0) {
            alert("ステップを1つ以上追加してください。");
            return;
        }

        const values = {
            name: timerValues.name.trim(),
            sets: timerValues.sets,
            restMinutes: timerValues.restMinutes,
            restSeconds: timerValues.restSeconds,
            steps: timerValues.steps,
        };

        if (editMenu) {
            updateMenu(editMenu.id, values);
            alert("メニューを更新しました。");
        } else {
            addMenu(values);
            alert("メニューを保存しました。");
        }
    };

    const handleCreateMenu = () => {
        navigate("/setting", {
            state: {
            editMenu: null,
            },
        });
    };

    const handleEditMenu = (menu: WorkoutMenu) => {
        navigate("/setting", {
            state: {
                editMenu: menu,
            },
        });

        setIsMenuListModalOpen(false);
    };

    return (
        <>
            <div className="dashboard py-4">
                <div className="setting-header d-flex justify-content-between mb-2">
                    <button
                        className="ctBtn grayBtn"
                        onClick={() => navigate("/")}
                    >
                        <i className="bi bi-arrow-left me-1" />
                        ダッシュボードに戻る
                    </button>

                    <button
                        className="ctBtn purpleBtn"
                        onClick={() =>
                            setIsMenuListModalOpen(true)
                        }
                    >
                        メニュー一覧
                    </button>
                </div>

                <h2 className="mb-4">
                    タイマー設定
                </h2>

                <TimerForm
                    key={`${editMenu?.id ?? "new"}-${formKey}`}
                    initialValues={timerValues}
                    onChange={setTimerValues}
                />

                <div className="setting-footer d-flex gap-2">
                    <button
                        className="ctBtn purpleBtn"
                        onClick={handleApplyTimer}
                    >
                        タイマー適用
                    </button>

                    <button
                        className="ctBtn purpleBtn"
                        onClick={handleSaveMenu}
                    >
                        {editMenu ? "メニュー更新" : "メニュー追加"}
                    </button>
                </div>
            </div>

            {isMenuListModalOpen && (
                <MenuListModal
                    onClose={() => setIsMenuListModalOpen(false)}
                    onSelect={handleSelectMenu}
                    onEdit={handleEditMenu}
                    onCreate={handleCreateMenu}
                />
            )}
        </>
    );
}