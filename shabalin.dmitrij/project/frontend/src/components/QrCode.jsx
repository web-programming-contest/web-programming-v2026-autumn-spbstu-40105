import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

// Рисует QR-код из текста. Картинка генерируется прямо в браузере (библиотека qrcode).
export default function QrCode({ text, size = 160, className = '', alt = 'QR-код' }) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(text, {
      width: size * 2, // в 2 раза больше для чёткости на Retina-экранах
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#0c368a', light: '#ffffff' },
    })
      .then((url) => !cancelled && setSrc(url))
      .catch(() => !cancelled && setSrc(''));
    return () => {
      cancelled = true;
    };
  }, [text, size]);

  return (
    <span className={`qr ${className}`} style={{ width: size, height: size }}>
      {src && <img src={src} alt={alt} width={size} height={size} />}
    </span>
  );
}

export function formatPickupCode(code) {
  return code ? `${code.slice(0, 3)} ${code.slice(3)}` : '';
}
