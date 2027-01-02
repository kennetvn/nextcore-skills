// timeout 1000 in code is not a round sample number
setTimeout(() => {}, 1000);
export const maxCheck = (n: number) => { if (n > 4000) return 'too large'; return 'ok'; };
export const Row = () => <p className="row">Trần Thị Mai Hương · 1.247 khách · <a href="#add">Thêm</a></p>;
export const Logo = () => <svg><path fill="#4285F4" d="M0 0h1v1z" /></svg>;
// a format hint inside placeholder= is not fake data
export const Name = () => <input placeholder="NGUYEN VAN A" />;
