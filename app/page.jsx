import Script from "next/script";
export default function Booth() {
  return (
    <>
      <link rel="stylesheet" href="/css/fonts.css" />
      <link rel="stylesheet" href="/css/style.css" />
      <Script src="/vendor/gsap/gsap.min.js" />
      <Script type="module" src="/js/app.js" />

      <header>
        <button
          className="logo"
          data-go="home"
          aria-label="IHC, kembali ke beranda"
        >
          <img
            src="logo_IHC/ihc_prime_logo.png"
            width="694"
            height="418"
            fetchPriority="high"
            alt="IHC — Indonesia Heart Center"
          />
          <span hidden>IHC</span>
        </button>
        <nav aria-label="Menu utama">
          <button data-go="booth">
            <svg viewBox="0 0 24 24">
              <path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Photobooth
          </button>
          <button data-go="magic">
            <svg viewBox="0 0 24 24">
              <path d="m3 18 12-12 3 3-12 12zM12 9l3 3M6 2v6M3 5h6m10 9v6m-3-3h6M20 1v4m-2-2h4" />
            </svg>
            Sihir Tangan 3D
          </button>
          <button data-go="gallery">Galeri</button>
          <button data-go="studio">
            <svg viewBox="0 0 24 24">
              <path d="M12 2 2.7 7v10L12 22l9.3-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5" />
            </svg>
            Studio 3D
          </button>
        </nav>
        <button id="mute" aria-pressed="false">
          <svg viewBox="0 0 24 24">
            <path d="M3 9v6h4l6 5V4L7 9Z" />
            <path className="sound" d="M16.5 8.5q3 3.5 0 7M19.5 5q6 7 0 14" />
            <path className="silent" d="m17 9 6 6m-6 0 6-6" />
          </svg>
          <span>Suara nyala</span>
        </button>
      </header>

      <main>
        <section id="home" className="screen">
          <div className="hero">
            <div className="eyebrow">
              <svg viewBox="0 0 44 22">
                <path d="M1 12h9l5-10 7 18 6-13 4 5h11" />
              </svg>{" "}
              IHC Photobooth
            </div>
            <h1>
              Infinite Healing,
              <br />
              <em>Honoring Life.</em>
            </h1>
            <p>
              Abadikan momen bersama Indonesia Heart Center. Pilih dari{" "}
              <b id="nframe"></b> frame dan bagikan senyummu.
            </p>
            <div className="cta">
              <button className="big red" id="startPhoto" aria-haspopup="dialog">
                Mulai foto
                <svg viewBox="0 0 24 24">
                  <path d="M4 12h16m-7-7 7 7-7 7" />
                </svg>
              </button>
              <button className="big" id="browse" aria-haspopup="dialog">
                <svg viewBox="0 0 24 24">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                Pilih frame
              </button>
            </div>
            <p className="note">
              <svg viewBox="0 0 24 24">
                <path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6" />
              </svg>
              Foto dan video diproses di perangkatmu.
            </p>
          </div>
          <div className="showcase">
            <svg className="pulse" aria-hidden="true" viewBox="0 0 700 120">
              <path d="M1 62h42l12-24 22 58 19-84 18 50h450l18-18 19 51 20-80 15 47h62" />
            </svg>
            <div id="strips" aria-label="Frame unggulan"></div>
            <div className="heart" aria-hidden="true"></div>
            <div id="pages" aria-label="Halaman frame unggulan"></div>
          </div>
        </section>
        <dialog id="catalog" aria-labelledby="catalogTitle">
          <div className="row">
            <h2 id="catalogTitle">Pilih frame</h2>
            <button id="dismiss" aria-label="Tutup">
              ×
            </button>
          </div>
          <div data-gallery=""></div>
        </dialog>
        <dialog id="framePreview" aria-labelledby="framePreviewTitle">
          <div className="row frame-preview-heading">
            <h2 id="framePreviewTitle">Pratinjau frame</h2>
            <button type="button" id="closeFramePreview" aria-label="Tutup pratinjau">
              ×
            </button>
          </div>
          <div id="framePreviewArt"></div>
          <div className="frame-preview-actions">
            <p id="framePreviewLayout"></p>
            <button type="button" className="red" id="confirmFramePreview">
              Pakai frame
            </button>
          </div>
        </dialog>

        <dialog id="photoSessionDialog" aria-labelledby="photoSessionTitle">
          <div className="row frame-preview-heading">
            <h2 id="photoSessionTitle">Sebelum mulai foto</h2>
            <button type="button" id="closePhotoSession" aria-label="Tutup formulir sesi foto">×</button>
          </div>
          <form id="photoSession" aria-describedby="photoSessionHint">
            <label>
              Nama (opsional)
              <input name="name" autoComplete="name" autoFocus minLength="2" maxLength="50" />
            </label>
            <label>
              Nomor telepon (opsional)
              <input name="phone" type="tel" autoComplete="tel" pattern="\+?[0-9]{8,15}" placeholder="Contoh 081234567890" />
            </label>
            <p id="photoSessionHint">Hasil foto otomatis masuk ke galeri di browser ini.</p>
            <button type="submit" className="red">Mulai hitung mundur</button>
          </form>
        </dialog>

        <section id="booth" className="screen">
          <div className="cols" id="setup">
            <div className="stagecol">
              <div className="cabin photo-cabin">
                <div className="cam-brand">IHC <span>♥</span> PHOTO STUDIO</div>
 <div className="slot" id="slotBooth"></div>
                <div className="focus-marks" aria-hidden="true">
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </div>
              </div>
              <div className="row center">
                <button type="button" className="big red" id="shoot" aria-haspopup="dialog">Mulai foto</button>
              </div>
              <p className="hint" id="shootHint"></p>
              <p id="poseHint" hidden></p>
            </div>
            <div className="panel">
              <div className="wizard-head"><h2>Atur fotomu</h2><button id="cart">Keranjang (0)</button></div>
 <div id="steps"></div><div id="currentFrame"></div>
              <fieldset>
                <legend>Layout</legend>
                <div className="chips" id="layouts"></div>
              </fieldset>
              <fieldset id="faceOptions">
                <legend>Filter wajah</legend>
                <div className="chips" id="faces"></div>
                <p className="hint" id="faceHint" role="status"></p>
              </fieldset>
              <fieldset>
                <legend>Efek tangan 3D</legend>
                <div className="chips" id="effects"></div>
              </fieldset>
              <div className="two">
                <fieldset>
                  <legend>Hitung mundur</legend>
                  <div className="chips" id="timers"></div>
                </fieldset>
                <fieldset>
                  <legend>Foto cadangan</legend>
                  <div className="chips" id="extras"></div>
                </fieldset>
              </div>
              <div data-gallery=""></div>
            </div>
          </div>

          <div className="cols" id="pick" hidden>
            <div className="panel">
              <h2>Pilih foto favoritmu</h2>
              <p id="pickInfo" aria-live="polite"></p>
              <div id="shots"></div>
              <div className="row">
                <button id="retake">Foto ulang</button>
                <button className="red" id="toDecor">
                  Lanjut hias
                </button>
              </div>
            </div>
            <div className="preview">
              <canvas id="pickPrev"></canvas>
            </div>
          </div>

          <div className="cols" id="decor" hidden>
            <div className="preview">
              <div id="paper">
                <canvas id="sheet"></canvas>
                <div id="stickers"></div>
              </div>
            </div>
            <div className="panel">
              <h2>Hias sesukamu</h2>
              <div className="tabs" role="tablist">
                <button role="tab" data-tab="frame" aria-selected="true">
                  Frame
                </button>
                <button role="tab" data-tab="filter">
                  Filter
                </button>
                <button role="tab" data-tab="stiker">
                  Stiker
                </button>
                <button role="tab" data-tab="tulis">
                  Tulisan
                </button>
              </div>
              <div data-pane="frame">
                <div data-gallery=""></div>
              </div>
              <div data-pane="filter" hidden>
                <div id="filters"></div>
              </div>
              <div data-pane="stiker" hidden>
                <p className="hint">
                  Ketuk untuk menempel. Geser untuk memindah, tarik titik merah
                  untuk memutar dan mengubah ukuran.
                </p>
                <div id="tray"></div>
              </div>
              <div data-pane="tulis" hidden>
                <label>
                  Judul di frame
                  <input
                    id="caption"
                    maxLength="28"
                    placeholder="Ikuti judul bawaan frame"
                  />
                </label>
                <label>
                  Tanggal atau catatan kecil
                  <input id="date" maxLength="24" />
                </label>
              </div>
              <div className="save">
                <button className="big red" id="savePng">
                  Simpan foto
                </button>
                <button className="big" id="saveVid">
                  Simpan live frame
                </button>
                <button id="print">Cetak</button>
                <button id="share" hidden>
                  Bagikan
                </button>
                <button id="again">Foto baru</button>
                <button data-go="gallery">Lihat galeri</button>
              </div>
              <p className="hint" id="gallerySaveStatus" role="status"></p>
              <p className="hint" id="saveInfo" aria-live="polite"></p>
            </div>
          </div>
        </section>

        <section id="gallery" className="screen" aria-labelledby="galleryTitle">
          <div className="gallery-heading">
            <div>
              <h2 id="galleryTitle" tabIndex="-1">Galeri foto</h2>
              <p>Foto yang tersimpan di browser ini.</p>
            </div>
            <button className="red" data-go="booth">Ambil foto</button>
          </div>
          <p id="galleryStatus" role="status"></p>
          <div id="pinnedPhotos" className="pinned-photos"></div>
        </section>

        <section id="magic" className="screen">
          <div className="cols wide">
            <div className="stagecol">
              <div className="cabin night">
                <div className="slot" id="slotMagic"></div>
              </div>
              <div className="row center">
                <button className="big red" id="snap">
                  Ambil foto
                </button>
                <button className="big" id="rec">
                  Rekam video
                </button>
                <button id="full">Layar penuh</button>
              </div>
              <p className="hint" id="magicInfo" aria-live="polite"></p>
            </div>
            <div className="panel">
              <h2>Sihir Tangan 3D</h2>
              <div className="tabs" id="modes" role="tablist"></div>
              <div data-mode="bingkai">
                <fieldset>
                  <legend>Isi bingkai</legend>
                  <div className="chips" id="isi"></div>
                </fieldset>
              </div>
              <div data-mode="jendela" hidden>
                <p>
                  Titik yang kamu ketuk akan tetap di tempatnya walau tanganmu
                  pergi. Bisa juga diklik langsung di layar.
                </p>
                <fieldset>
                  <legend>Isi jendela</legend>
                  <div className="chips" id="isiJendela"></div>
                </fieldset>
                <button type="button" id="tutupJendela">
                  Tutup semua jendela
                </button>
              </div>
              <div data-mode="kosmos" hidden>
                <label>
                  Tulisan untuk pose peace
                  <span className="inline">
                    <input id="kata" maxLength="12" placeholder="I LOVE U" />
                    <button id="kataGo">Pakai</button>
                  </span>
                </label>
              </div>
              <div data-mode="partikel" hidden>
                <fieldset>
                  <legend>Bentuk</legend>
                  <div className="chips" id="shapes"></div>
                </fieldset>
                <label>
                  Tulis namamu
                  <span className="inline">
                    <input
                      id="word"
                      maxLength="10"
                      placeholder="Contoh: Nana"
                    />
                    <button id="wordGo">Jadikan partikel</button>
                  </span>
                </label>
                <fieldset>
                  <legend>Warna</legend>
                  <div className="chips" id="palettes"></div>
                </fieldset>
              </div>
              <div data-mode="mochi" hidden>
                <fieldset>
                  <legend>Siapa temanmu?</legend>
                  <div className="chips" id="petsel"></div>
                </fieldset>
              </div>
              <div data-mode="jari" hidden>
                <p>
                  Setiap jari yang kamu angkat memunculkan teman permen. Angkat
                  dua tangan untuk merangkai kalung manik di antaranya.
                </p>
              </div>
              <div className="chips">
                <button type="button" id="rangka" aria-pressed="false">
                  Tampilkan kerangka tangan
                </button>
              </div>
              <h3>Gerakan tangan</h3>
              <ul id="guide"></ul>
            </div>
          </div>
        </section>

        <section id="studio" className="screen">
          <div className="cols" id="studioCols">
            <div className="stagecol">
              <div className="cabin tall">
                <div className="valance" aria-hidden="true"></div>
                <canvas
                  id="studio3d"
                  width="1080"
                  height="1920"
                  aria-label="Pratinjau video 3D"
                ></canvas>
              </div>
              <div className="row center">
                <button className="big red" id="studioRec">
                  Rekam video
                </button>
                <button className="big" id="studioUlang">
                  Ulang dari awal
                </button>
              </div>
              <p className="hint" id="studioInfo" aria-live="polite"></p>
            </div>
            <div className="panel">
              <h2>Studio 3D</h2>
              <div
                className="chips"
                id="stAdegan"
                aria-label="Jenis animasi"
              ></div>
              <p className="hint" id="studioApa"></p>
              <fieldset data-studio="bola">
                <legend>Aturan bola</legend>
                <div className="chips" id="stBola"></div>
              </fieldset>
              <fieldset data-studio="loop">
                <legend>Animasi</legend>
                <div className="chips" id="stLoop"></div>
              </fieldset>
              <fieldset data-studio="tari">
                <legend>Gerakan</legend>
                <div className="chips" id="stTari"></div>
              </fieldset>
              <div data-studio="foto">
                <div className="row">
                  <button id="stPilih">Pilih foto</button>
                  <button id="stContoh">Pakai gambar contoh</button>
                </div>
                <input type="file" id="stFile" accept="image/*" hidden />
                <div id="stShots" hidden></div>
                <fieldset>
                  <legend>Gaya</legend>
                  <div className="chips" id="stGaya"></div>
                </fieldset>
                <fieldset>
                  <legend>Gerak kamera</legend>
                  <div className="chips" id="stGerak"></div>
                </fieldset>
                <fieldset>
                  <legend>Hiasan melayang</legend>
                  <div className="chips" id="stHias"></div>
                </fieldset>
              </div>
              <div data-studio="data">
                <label>
                  Data (nama, lalu angka tiap waktu)
                  <textarea id="stData" rows="7" spellCheck="false"></textarea>
                </label>
                <p className="hint" id="stDataErr" role="alert"></p>
              </div>
              <label>
                Tulisan 3D
                <input
                  id="stTeks"
                  maxLength="32"
                  placeholder="Boleh dikosongkan"
                />
              </label>
              <fieldset>
                <legend>Tema warna</legend>
                <div className="chips" id="stTema"></div>
              </fieldset>
              <fieldset>
                <legend>Lagu</legend>
                <div className="chips" id="stLagu"></div>
              </fieldset>
              <fieldset>
                <legend>Panjang video</legend>
                <div className="chips" id="stDetik"></div>
              </fieldset>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div id="social">
          <a
            href="https://www.instagram.com/indonesiaheartcenter"
            aria-label="Instagram Indonesia Heart Center"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4.2" />
              <circle cx="17.5" cy="6.5" r=".6" />
            </svg>
          </a>
          <a
            href="https://www.facebook.com/indonesiaheartcenter"
            aria-label="Facebook Indonesia Heart Center"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24">
              <path
                fill="currentColor"
                stroke="none"
                d="M14.3 22v-9h3l.5-3.5h-3.5V7.2c0-1 .3-1.7 1.8-1.7H18V2.3c-.4-.1-1.5-.3-2.8-.3-3 0-5 1.8-5 5.1v2.4H7V13h3.2v9Z"
              />
            </svg>
          </a>
          <a
            href="https://www.tiktok.com/@indonesiaheartcenter"
            aria-label="TikTok Indonesia Heart Center"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24">
              <path
                fill="currentColor"
                stroke="none"
                d="M14 2h3a5 5 0 0 0 5 5v3.6A9 9 0 0 1 17 9v6.5a6.6 6.6 0 1 1-7.3-6.6v3.7a3 3 0 1 0 3.6 3V2Z"
              />
            </svg>
          </a>
          <span>@indonesiaheartcenter</span>
        </div>
        <a href="/dashboard" id="manage">
          <svg viewBox="0 0 24 24">
            <path d="M4 5h16M4 12h16M4 19h16" />
            <g fill="white">
              <circle cx="8" cy="5" r="2.4" />
              <circle cx="16" cy="12" r="2.4" />
              <circle cx="8" cy="19" r="2.4" />
            </g>
          </svg>
          Dashboard
        </a>
      </footer>

      <div id="stageWrap">
        <canvas id="stage" aria-label="Tampilan kamera"></canvas>
        <canvas id="faceLayer" aria-hidden="true" hidden></canvas>
        <div id="count" aria-live="assertive"></div>
        <div id="flash"></div>
        <div id="dots"></div>
        <div id="badge" aria-live="polite"></div>
        <button id="cancel" hidden>
          Batal
        </button>
        <div id="ask">
          <div className="camera-art" aria-hidden="true">
            <svg viewBox="0 0 320 88">
              <path
                d="M2 48h37l6-9 8 20 9-39 9 44 8-24 6 8h149l7-10 8 22 8-40 9 43 8-23 6 8h38"
                stroke="#48bac8"
                strokeWidth="2.3"
              />
              <circle cx="160" cy="44" r="43" fill="#fff" stroke="#c0e9ee" />
              <path
                d="M135 29h10l5-8h19l6 8h10q6 0 6 6v27q0 6-6 6h-50q-6 0-6-6V35q0-6 6-6Z"
                fill="#117d9b"
                stroke="none"
              />
              <circle cx="160" cy="48" r="16" stroke="none" fill="white" />
              <circle cx="183" cy="36" r="2.5" fill="#8df0f1" stroke="none" />
              <path
                d="M199 4q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11M115 61q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8"
                fill="#edb748"
                stroke="none"
              />
            </svg>
          </div>
          <h3 id="askTitle"></h3>
          <p id="askText"></p>
          <div className="row center">
            <button className="red" id="camOn">
              Nyalakan kamera
            </button>
            <button id="demoOn">Coba tanpa kamera</button>
          </div>
        </div>
        <div id="demoBar" hidden>
          <span>Gerakkan kursor sebagai tangan</span>
          <div id="poses"></div>
        </div>
      </div>
      <div id="printArea"></div>
      <dialog id="basket"><h3>Keranjang premium</h3><div id="items"></div><p id="total"></p><button id="more">Pilih lagi</button> <button className="red" id="proceed">Lanjut bayar</button></dialog>
 <dialog id="checkout" aria-labelledby="purchaseTitle">
        <button id="closeCheckout" aria-label="Tutup">
          ×
        </button>
        <img id="product" alt="" />
        <h3 id="purchaseTitle"></h3>
        <strong id="price"></strong>
        <p>Akses selama 24 jam di browser ini setelah pembayaran berhasil.</p>
        <form id="customer">
          <label>
            Nama
            <input
              name="name"
              autoComplete="name"
              minLength={2}
              maxLength={50}
              required
            />
          </label>
          <label>
            Nomor telepon
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              pattern="[+]?[0-9]{8,15}"
              required
              placeholder="081234567890"
            />
          </label>
          <small>
            Nama dan nomor disimpan untuk verifikasi pesanan oleh admin. Foto
            tetap di perangkat.
          </small>
          <button className="red">Buat pesanan QRIS</button>
        </form>
        <section id="payment" hidden>
          <p>
            Pindai QRIS dan bayar sesuai nominal ke <b id="merchant"></b>.
          </p>
          <img id="qrImage" alt="QRIS merchant" />
          <a download="qris.png" id="downloadQr">
            Unduh QRIS
          </a>
          <form id="referenceForm">
            <label>
              Nomor referensi di bukti pembayaran
              <input
                name="reference"
                required
                pattern="[A-Za-z0-9\-]{5,50}"
                maxLength={50}
              />
            </label>
            <button className="red">Saya sudah bayar</button>
          </form>
        </section>
        <small id="orderNumber"></small>
        <button id="verify" hidden>
          Cek pembayaran
        </button>
        <p role="status" id="payStatus"></p>
      </dialog>
      <div id="toast" role="status"></div>
    </>
  );
}
