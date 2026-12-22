import Modal from './Modal';

export default function ConfirmDeleteModal({ name, onYes, onClose }) {
  return (
    <Modal title={`Delete ${name}?`} onClose={onClose}>
      <p className="text-slate-600 mb-4">
        This cannot be undone. Past invoices keep their copy.
      </p>
      <div className="flex justify-end gap-2">
        <button className="btn ghost" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn"
          onClick={() => {
            onYes();
            onClose();
          }}
        >
          Delete
        </button>
      </div>
    </Modal>
  );
}

