export const BadIconBtn = ({ onClose }: { onClose: () => void }) => (
  <button onClick={() => onClose()}><svg viewBox="0 0 16 16"><path d="M2 2l12 12" /></svg></button>
);
export const BadIconComp = () => <button type="button"><CloseIcon /></button>;
export const BadImg = () => <img src="/room.jpg" />;
