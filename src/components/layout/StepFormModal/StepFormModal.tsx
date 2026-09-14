import { useEffect, useState } from "react";
import { Modal } from "react-bootstrap";
import StepForm, {
    type StepFormValues,
} from "./StepForm/StepForm";

const emptyValues: StepFormValues = {
    name: "",
    minutes: 0,
    seconds: 0,
    memo: "",
    restMinutes: 0,
    restSeconds: 0,
};

type ModalProps = {
    show: boolean;
    onHide: () => void;
    onSave: (values: StepFormValues) => void;
    initialValues?: StepFormValues;
    isEditing?: boolean;
};

export default function StepFormModal({
    show,
    onHide,
    onSave,
    initialValues,
    isEditing = false,
}: ModalProps) {
    const [values, setValues] =
        useState<StepFormValues>(emptyValues);

    useEffect(() => {
        if (!show) {
            return;
        }

        if (initialValues) {
            setValues(initialValues);
        } else {
            setValues(emptyValues);
        }
    }, [show, initialValues]);

    const handleSave = () => {
        if (!values.name.trim()) {
            return;
        }

        onSave({
            ...values,
            name: values.name.trim(),
        });
    };

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
        >
            <Modal.Header closeButton>
                <Modal.Title>
                    {isEditing
                        ? "ステップ編集"
                        : "ステップ追加"}
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <StepForm
                    values={values}
                    onChange={setValues}
                />
            </Modal.Body>

            <Modal.Footer>
                <button
                    type="button"
                    className="ctBtn grayBtn"
                    onClick={onHide}
                >
                    キャンセル
                </button>

                <button
                    type="button"
                    className="ctBtn yellowBtn"
                    onClick={handleSave}
                >
                    保存
                </button>
            </Modal.Footer>
        </Modal>
    );
}