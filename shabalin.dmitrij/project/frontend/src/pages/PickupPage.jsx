import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { api } from '../api.js';
import { TextField } from '../components/Controls.jsx';
import { formatPrice, goodsCount } from '../utils/format.js';
import { REQUIRED } from '../utils/validation.js';
import './PickupPage.css';

// Страница выдачи заказа для курьера или сотрудника пункта выдачи.
// Заказ подтверждается QR-кодом из личного кабинета покупателя
// (камерой или фото) либо номером заказа и 6-значным кодом выдачи.

function validateOrderId(v) {
  if (!v) return REQUIRED;
  if (!/^\d{1,9}$/.test(v)) return 'Номер заказа — только цифры';
  return '';
}

function validateCode(v) {
  const d = v.replace(/\D/g, '');
  if (!d) return REQUIRED;
  if (d.length !== 6) return 'Код выдачи — 6 цифр';
  return '';
}

function formatCodeInput(v) {
  const d = v.replace(/\D/g, '').slice(0, 6);
  return d.length > 3 ? `${d.slice(0, 3)} ${d.slice(3)}` : d;
}

// Расшифровка QR-кода с картинки (кадр камеры или загруженное фото)
function decodeImage(source, width, height, canvas) {
  const maxSide = 1000;
  const k = Math.min(1, maxSide / Math.max(width, height));
  const w = Math.round(width * k);
  const h = Math.round(height * k);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const found = jsQR(data.data, w, h, { inversionAttempts: 'dontInvert' });
  return found?.data || null;
}

export default function PickupPage() {
  const [values, setValues] = useState({ orderId: '', code: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { ok: true, order } | { ok: false, message }
  const [camera, setCamera] = useState('off'); // off | starting | on | error
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(0);
  const fileRef = useRef(null);

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamera((c) => (c === 'error' ? c : 'off'));
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  // Показываем результат проверки, даже если он ниже края экрана
  const resultRef = useRef(null);
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [result]);

  const submit = useCallback(
    async (body) => {
      setBusy(true);
      setResult(null);
      try {
        const order = await api.pickup(body);
        setResult({ ok: true, order });
        setCameraError('');
        setValues({ orderId: '', code: '' });
        setErrors({});
      } catch (e) {
        setResult({ ok: false, message: e.message });
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const onQrText = useCallback(
    (text) => {
      if (!/^GADGETHUB:\d+:\d{6}$/.test(text.trim())) {
        setResult({ ok: false, message: 'Это не QR-код заказа Gadget Hub.' });
        return;
      }
      submit({ qr: text.trim() });
    },
    [submit]
  );

  const startCamera = async () => {
    setResult(null);
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamera('error');
      setCameraError('Браузер не даёт доступ к камере. Загрузите фото QR-кода или введите код вручную.');
      return;
    }
    setCamera('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      setCamera('on');
      const tick = () => {
        if (!streamRef.current) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          const text = decodeImage(video, video.videoWidth, video.videoHeight, canvasRef.current);
          if (text) {
            stopCamera();
            onQrText(text);
            return;
          }
        }
        frameRef.current = requestAnimationFrame(tick);
      };
      frameRef.current = requestAnimationFrame(tick);
    } catch (e) {
      streamRef.current = null;
      setCamera('error');
      setCameraError(
        e?.name === 'NotAllowedError'
          ? 'Доступ к камере запрещён. Разрешите его в настройках браузера или загрузите фото QR-кода.'
          : 'Не удалось включить камеру. Загрузите фото QR-кода или введите код вручную.'
      );
    }
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setResult({ ok: false, message: 'Выберите изображение с QR-кодом (PNG или JPG).' });
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const text = decodeImage(img, img.naturalWidth, img.naturalHeight, canvasRef.current);
      URL.revokeObjectURL(url);
      if (text) onQrText(text);
      else setResult({ ok: false, message: 'На изображении не найден QR-код. Попробуйте другое фото.' });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setResult({ ok: false, message: 'Не удалось открыть изображение.' });
    };
    img.src = url;
  };

  const setField = (field, value) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) {
      setErrors((er) => ({ ...er, [field]: field === 'orderId' ? validateOrderId(value) : validateCode(value) }));
    }
  };

  const onManualSubmit = (e) => {
    e.preventDefault();
    const found = { orderId: validateOrderId(values.orderId), code: validateCode(values.code) };
    setErrors(found);
    if (found.orderId || found.code) return;
    submit({ orderId: Number(values.orderId), code: values.code.replace(/\D/g, '') });
  };

  return (
    <main className="pickup-page">
      <div className="container">
        <h1 className="page-title">Выдача заказа</h1>
        <p className="pickup-page__lead">
          Страница для курьера и пункта выдачи. Отсканируйте QR-код из личного кабинета покупателя или введите номер
          заказа и код выдачи: после проверки заказ получит статус «Получен».
        </p>

        <div className="pickup-page__grid">
          <section className="account-panel scan" aria-labelledby="scan-title">
            <h2 className="scan__title" id="scan-title">
              Сканировать QR-код
            </h2>
            <div className={`scan__viewport scan__viewport--${camera}`}>
              <video ref={videoRef} className="scan__video" muted playsInline />
              {camera !== 'on' && (
                <div className="scan__placeholder">
                  <span className="scan__frame" aria-hidden="true" />
                  <p>{camera === 'starting' ? 'Включаем камеру…' : 'Наведите камеру на QR-код покупателя'}</p>
                </div>
              )}
              {camera === 'on' && <span className="scan__target" aria-hidden="true" />}
            </div>
            {cameraError && <p className="scan__error">{cameraError}</p>}
            <div className="scan__actions">
              {camera === 'on' ? (
                <button type="button" className="btn btn--pink" onClick={stopCamera}>
                  Выключить камеру
                </button>
              ) : (
                <button type="button" className="btn btn--blue" onClick={startCamera} disabled={camera === 'starting' || busy}>
                  Включить камеру
                </button>
              )}
              <button type="button" className="btn-text" onClick={() => fileRef.current?.click()} disabled={busy}>
                Загрузить фото QR-кода
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
            </div>
            <canvas ref={canvasRef} hidden />
          </section>

          <section className="account-panel manual" aria-labelledby="manual-title">
            <h2 className="scan__title" id="manual-title">
              Ввести код вручную
            </h2>
            <form className="manual__form" onSubmit={onManualSubmit} noValidate>
              <TextField
                label="Номер заказа"
                required
                inputMode="numeric"
                placeholder="Например, 567801"
                maxLength={9}
                value={values.orderId}
                onChange={(e) => setField('orderId', e.target.value.replace(/\D/g, ''))}
                onBlur={() => values.orderId && setErrors((er) => ({ ...er, orderId: validateOrderId(values.orderId) }))}
                error={errors.orderId}
                helper="Только цифры"
              />
              <TextField
                label="Код выдачи"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000 000"
                maxLength={7}
                value={values.code}
                onChange={(e) => setField('code', formatCodeInput(e.target.value))}
                onBlur={() => values.code && setErrors((er) => ({ ...er, code: validateCode(values.code) }))}
                error={errors.code}
                helper="6 цифр из личного кабинета покупателя"
              />
              <button type="submit" className="btn btn--blue" disabled={busy}>
                {busy ? 'Проверяем…' : 'Выдать заказ'}
              </button>
            </form>
          </section>
        </div>

        {result && (
          <section
            ref={resultRef}
            className={`account-panel pickup-result pickup-result--${result.ok ? 'ok' : 'error'}`}
            role="status"
            aria-live="polite"
          >
            {result.ok ? (
              <>
                <p className="pickup-result__title">✓ Заказ № {result.order.id} выдан</p>
                <p className="pickup-result__meta">
                  {goodsCount(result.order.totalCount)} на {formatPrice(result.order.totalPrice)} ·{' '}
                  {result.order.delivery === 'delivery' ? 'доставка курьером' : 'самовывоз'} ·{' '}
                  {new Date(result.order.receivedAt).toLocaleString('ru-RU')}
                </p>
                <ul className="pickup-result__items">
                  {result.order.items.map((it) => (
                    <li key={it.id}>
                      <span>{it.name}</span>
                      <span>{it.quantity} шт.</span>
                    </li>
                  ))}
                </ul>
                <p className="pickup-result__hint">Сверьте товары с заказом и передайте их покупателю.</p>
              </>
            ) : (
              <p className="pickup-result__title">{result.message}</p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
