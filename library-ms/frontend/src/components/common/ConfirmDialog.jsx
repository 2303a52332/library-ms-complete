import Modal from './Modal';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, danger = true }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Are you sure?'} width={420}>
      <p style={{ fontSize: 14, color: 'var(--ink2)', lineHeight: 1.6, marginBottom: 8 }}>
        {message || 'This action cannot be undone.'}
      </p>
      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button
          className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => { onConfirm(); onClose(); }}
        >
          Confirm
        </button>
      </div>
    </Modal>
  );
}
