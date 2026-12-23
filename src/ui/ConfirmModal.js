import Modal from './Modal.js';
import { Button, txt } from './UIKit.js';
import { COLORS } from './Theme.js';

export function confirmModal(scene, { title = 'Xác nhận', message, okLabel = 'Đồng ý', okColor = COLORS.red, onOk }) {
  const m = new Modal(scene, { title, width: 560, height: 360 });
  m.body.add(txt(scene, 280, 130, message, 24, '#ffffff', { wrap: 480 }));
  m.body.add(new Button(scene, 150, 280, 200, 76, { label: 'Hủy', color: COLORS.gray, onClick: () => m.close() }));
  m.body.add(new Button(scene, 410, 280, 200, 76, { label: okLabel, color: okColor, onClick: () => { m.close(); onOk?.(); } }));
  return m;
}
