import { useState, useEffect } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';  // ← 改這裡

export default function CreateEvent() {
  const [eventName, setEventName] = useState('');
  const [message, setMessage] = useState('');
  const [eventData, setEventData] = useState(null);
  const [token, setToken] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token') || '';
      setToken(storedToken);
    }
  }, []);

  const handleCreate = async () => {
    if (!token) {
      setMessage('請先登入');
      return;
    }
    if (!eventName) {
      setMessage('請輸入活動名稱');
      return;
    }

    try {
      const res = await axios.post('http://127.0.0.1:8000/create_event', 
        null, 
        { 
          params: { event_name: eventName },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setEventData(res.data);
      setMessage('活動建立成功！');
    } catch (err) {
      setMessage('建立失敗：' + (err.response?.data?.detail || err.message));
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: 'auto', textAlign: 'center' }}>
      <h1>建立新活動</h1>

      {!token ? (
        <p style={{ color: 'red' }}>請先返回首頁登入</p>
      ) : (
        <>
          <input 
            placeholder="活動名稱 (e.g. 公司年會 2026)"
            value={eventName}
            onChange={e => setEventName(e.target.value)}
            style={{ width: '100%', padding: '12px', margin: '20px 0', fontSize: '16px' }}
          />

          <button 
            onClick={handleCreate}
            style={{ padding: '12px 30px', fontSize: '18px', background: '#0070f3', color: 'white', border: 'none', borderRadius: '5px' }}
          >
            建立活動
          </button>

          {message && <p style={{ color: message.includes('成功') ? 'green' : 'red', marginTop: '20px' }}>{message}</p>}

          {eventData && (
            <div style={{ marginTop: '40px' }}>
              <h2>活動資訊</h2>
              <p><strong>活動 ID：</strong> {eventData.event_id}</p>
              <p><strong>活動連結：</strong> {eventData.event_url}</p>
              
              <h3>QR Code（賓客掃描自拍）</h3>
              <div style={{ background: 'white', padding: '20px', display: 'inline-block', border: '1px solid #ddd', borderRadius: '8px' }}>
                <QRCodeSVG value={eventData.event_url} size={256} level="Q" />
              </div>
              
              <p style={{ marginTop: '20px' }}>
                你可以把 QR Code 放場地大螢幕、海報或 WhatsApp 群組，賓客掃描後即可自拍找照片。
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}