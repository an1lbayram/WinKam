# 🧹 WinKam - Windows System Optimizer & Cleaner

![Python](https://img.shields.io/badge/Python-3.8%2B-blue?logo=python)
![Electron](https://img.shields.io/badge/Electron-Latest-47848F?logo=electron)
![React](https://img.shields.io/badge/React-18-blue?logo=react)
![License](https://img.shields.io/badge/License-MIT-green)

> **"Windows sisteminizi tek tıkla arındırın. Güvenli, şeffaf, etkili."**

WinKam, Windows işletim sisteminizdeki gereksiz geçici dosyaları temizleyen, sistemi optimize eden, ağ (Winsock/DNS) ve sistem dosyalarını (SFC scannow) onaran ve sistem imaj yedeği almanızı sağlayan açık kaynaklı bir araçtır. **Python CLI** çekirdeği ve **Electron + React** grafik arayüzü sunar.

🌐 *Read this in [English](README_en.md).*

---

## ✨ Özellikler

- 🛡️ **Güvenli Temizlik:** Sistem için kritik olan kayıt defteri veya sistem dosyalarını silmez; whitelist mantığıyla çalışır.
- ⚡ **İnteraktif Modlar:**
  - **dry-run:** Hiçbir dosya silmeden hedefleri listeler (admin gerekmez).
  - **safe:** Kullanıcı Temp, tarayıcı önbelleği ve Geri Dönüşüm Kutusu gibi düşük riskli alanları temizler.
  - **advanced:** Windows Temp, Windows Update önbelleği ve Yazıcı Spooler gibi derin sistem alanlarını temizler.
- 📝 **Şeffaf Loglama:** Yapılan tüm işlemler `/logs` klasörüne zaman damgasıyla kaydedilir.
- 🌐 **Ağ & Sistem Onarımı:** DNS temizleme, Winsock sıfırlama ve SFC çekirdek dosya onarımı.
- 💾 **Sistem Yedekleme:** Harici disklere Windows güvenli imaj yedeği alma.
- 🖥️ **Canlı Loglu GUI (Electron + React):** İşlem durumunu, yetki Seviyesini ve canlı terminal çıktılarını web/masaüstü ekranında izleme.

---

## 🚀 Kolay Kurulum

### Ön Koşullar

- Windows 10 veya Windows 11
- Python 3.10 veya üzeri ([Python'u indirin](https://www.python.org/)); CLI ve Electron uygulamasının Python köprüsü için
- Node.js 24 LTS ([Node.js'i indirin](https://nodejs.org/)); UI paketinde tanımlı Vite 8 ve Electron script'leri için
- Git ([Git'i indirin](https://git-scm.com/))

Yönetici yetkisi kurulum için gerekmez. Gerçek sistem temizliği ve onarım işlemlerinde PowerShell'i yönetici olarak açın; önce `dry-run` ile önizleme yapın.

### 1. Projeyi indirin

PowerShell veya Windows Terminal'de:
```powershell
git clone https://github.com/an1lbayram/WinKam.git
cd WinKam
```

### 2. Python CLI'yi kurup çalıştırın (isteğe bağlı)

```powershell
python -m pip install -e .
winkam clean --mode dry-run
```

Önizleme sonuçlarını kontrol ettikten sonra güvenli temizliği `winkam clean --mode safe` ile çalıştırabilirsiniz.

### 3. Electron arayüzünü geliştirme modunda çalıştırın

`electron:dev` script'i Python paketini de yükler. UI dizinine geçip bağımlılıkları kurun ve uygulamayı başlatın:
```powershell
cd ui
npm ci
npm run electron:dev
```

### 4. Derleme

- Yalnızca web arayüzünü derlemek için `ui` dizininde: `npm run build` (çıktı: `ui/dist`)
- Windows masaüstü yükleyicisini oluşturmak için `ui` dizininde: `npm run dist:win` (çıktı: `ui/release`)

`dist:win` script'i paketleme öncesi Python kaynaklarını senkronize eder ve Windows x64 yükleyicisini oluşturur.

---

## 🛠️ Diğer CLI Komutları

| Komut | Açıklama |
|---|---|
| `winkam clean --mode dry-run` | Silinecek alanları güvenle simüle eder. |
| `winkam clean --mode safe` | Güvenli temizlik modunu çalıştırır. |
| `winkam clean --mode advanced` | Derin sistem temizliği gerçekleştirir. |
| `winkam repair` | Sistem dosyalarını onarır (SFC scannow). |
| `winkam network` | DNS temizler ve Winsock sıfırlar. |
| `winkam backup --target D` | D sürücüsüne sistem yedeği alır. |

---

## 🔒 Güvenlik Notu

- **Silme İşlemleri:** `safe` ve `advanced` modları dosya siler. Gerçek işlem yapmadan önce daima `dry-run` modunda test edin.
- **Whitelist Kontrolü:** Temizlenecek klasör hedefleri `config/config.ini` dosyası üzerinden kontrol edilir.

---

## 📂 Proje Yapısı

```text
WinKam/
├── py-src/winkam/            # Python CLI kaynak kodları
├── config/config.ini         # Temizlik hedefleri ve kuralları
├── logs/                     # Zaman damgalı çalışma logları
├── ui/                       # Electron + React görsel arayüz
│   ├── src/                  # React bileşenleri
│   └── package.json          # Electron & UI bağımlılıkları
├── README.md
└── LICENSE
```

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.

**Geliştirici:** [Anıl Bayram](https://an1lbayram.vercel.app/) | [GitHub](https://github.com/an1lbayram)
