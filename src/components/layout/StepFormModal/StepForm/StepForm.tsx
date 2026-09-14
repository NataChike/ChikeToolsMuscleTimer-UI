export type StepFormValues = {
    name: string;
    minutes: number;
    seconds: number;
    memo: string;
    restMinutes: number;
    restSeconds: number;
};

type StepFormProps = {
    values: StepFormValues;
    onChange: (values: StepFormValues) => void;
};

export default function StepForm({ values, onChange }: StepFormProps) {
    return (
        <>
            <div className="step-form">
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップ名</label>
                    <input
                        type="text"
                        className="form-control"
                        value={values.name}
                        onChange={(e) => onChange({ ...values, name: e.target.value })}
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップ時間</label>
                    <div className="input-group">
                        <input
                            type="number"
                            min="0"
                            max="99"
                            className="form-control"
                            value={values.minutes}
                            onChange={(e) => onChange({ ...values, minutes: Number(e.target.value) })}
                        />
                        <span className="input-group-text">分</span>

                        <input
                            type="number"
                            min="0"
                            max="59"
                            className="form-control"
                            value={values.seconds}
                            onChange={(e) => onChange({ ...values, seconds: Number(e.target.value) })}
                        />
                        <span className="input-group-text">秒</span>
                    </div>
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップ後休憩時間</label>
                    <div className="input-group">
                        <input
                            type="number"
                            min="0"
                            max="99"
                            className="form-control"
                            value={values.restMinutes}
                            onChange={(e) =>
                                onChange({...values, restMinutes: Number(e.target.value)})}
                        />
                        <span className="input-group-text">分</span>

                        <input
                            type="number"
                            min="0"
                            max="59"
                            className="form-control"
                            value={values.restSeconds}
                            onChange={(e) =>onChange({...values, restSeconds: Number(e.target.value)})}
                        />

                        <span className="input-group-text">秒</span>
                    </div>
                </div>
                <div className="mb-3">
                    <label className="form-label fw-semibold d-block">ステップメモ</label>
                    <textarea
                        className="form-control"
                        rows={4}
                        placeholder="メモを入力してください"
                        value={values.memo}
                        onChange={(e) => onChange({ ...values, memo: e.target.value })}
                    />
                </div>
            </div>
        </>
    )
}