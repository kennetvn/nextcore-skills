export const GoodIconBtn = ({ onClose }: { onClose: () => void }) => (
  <button aria-label="Close dialog" onClick={() => onClose()}><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M2 2l12 12" /></svg></button>
);
export const GoodSvgTitle = () => <button type="button"><svg viewBox="0 0 16 16"><title>Delete</title><path d="M2 2h12" /></svg></button>;
export const GoodTextBtn = () => <button type="button"><CloseIcon /> Close</button>;
export const GoodSrOnlyBtn = () => <button type="button"><IconTrash /><span className="sr-only">Delete</span></button>;
export const GoodItalicTextBtn = () => <button type="button"><i>Edit</i></button>;
export const GoodSpreadBtn = (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props}><CloseIcon /></button>;
export const GoodDecorativeImg = () => <img src="/wave.svg" alt="" />;
export const GoodAltImg = ({ name }: { name: string }) => <img src="/room.jpg" alt={name} />;
export const GoodImgMention = () => <p>Missing cover renders no &lt;img&gt; element or matches /&lt;img /g.</p>;
export const imgRegexCheck = (html: string) => html.match(/<img [^>]*>/g) ?? [];
export const imgTextCheck = () => 'empty state has no <img>';
