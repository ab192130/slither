# ✦ SLITHER

Minimalist Slither Experience. Təmizlənmiş (deslopped), studiya səviyyəli konsol/video oyunu interfeysi, canlı Attract Mode AI simulyasiyası və axıcı sub-piksel kinetika.

---

## ✦ Video Oyun Əsas Menyusu (Console Title Screen)

Ənənəvi veb pop-up qutuları tamamilə aradan qaldırıldı və əsl AAA/İndi video oyunu (*Hades*, *Inside*, *Geometry Wars*) konsepsiyasına keçid edildi:

1. **Attract Mode (Canlı Oyun Dünyası)**:
   - Əsas menyuda olarkən arxa planda avtonom, ağıllı bir süni intellekt (AI) ilanı sərbəst şəkildə kətan üzərində zərrələri ovlayır, döngələrdən zərif manevrlər edir və stardust izləri buraxır.
2. **Klaviatura ilə Konsol Naviqasiyası**:
   - `W / S` və ya `↑ / ↓` — menyu bəndləri arasında gəzin (hər keçiddə taktil kursor səsi eşidilir).
   - `A / D` və ya `← / →` — `REJİM` və `DİNAMİKA` seçimlərini birbaşa menyu üstündə dəyişin (`◀ KLASSİK ▶`, `◀ STANDART ▶`).
   - `Enter` və ya `Space` — seçilmiş əmri icra edin və ya dərhal oyuna başlayın.
   - Siçanla hover və klik də tam dəstəklənir və klaviatura kursoru ilə avtomatik sinxronlaşır.
3. **Kinematik Başlama Keçidi**:
   - Oyuna başladıqda menyu sola doğru zərif sürüşərək dissolves olur, sub-bass riser səsi çaxır və oyunçu mərkəzdə işıq dalğası ilə doğulur.
4. **Vahid Konsol Ekran Sistemi**:
   - Kvant Kodeksi artıq **Entity Archive** kimi iki panelli kataloqdur: solda siyahı, sağda seçilmiş zərrənin böyük canlı animasiyası və detalları.
   - Nailiyyətlər **Milestone Log** adlı plitka şəbəkəsinə, Tənzimləmələr isə sekme bazlı **Preferences** ekranına çevrildi.
   - Oyun bitmə ekranı **Session Report** oldu: animasiyalı xal sayımı, dərəcə (rank) və konsol tipli əmrlər.
   - Bir vaxt yalnız bir ekran görünür. `Esc` həmişə bir səviyyə geri qayıdır (kodeks → fasilə → oyun).
5. **Tam Ekran**:
   - İstənilən vaxt `F` düyməsini basaraq və ya menyudan tam ekran rejiminə keçə bilərsiniz.

---

## 🕹️ İdarəetmə (Controls)

### Əsas Menyu:
- `W / S` və ya `↑ / ↓`: Menyu bəndləri arasında hərəkət
- `A / D` və ya `← / →`: Rejim və Çətinliyi dəyişmə
- `Enter / Space`: Başla / Təsdiq et
- `F`: Tam Ekran rejimi

### Tənzimləmələr (Flat Settings):
Sekmeler yoxdur — bütün parametrlər `AUDIO / VISUAL / SYSTEM` bölüm başlıqları ilə tək bir siyahıdadır.
- `W / S` və ya `↑ / ↓`: Parametr seç
- `A / D` və ya `← / →`: Seçili parametrin **dəyərini dəyiş**
- `Enter / Space`: Dəyəri dəyişmək (qısa yol)
- `Esc`: Geri qayıt

### Oyun Əsnasında:
- `W`, `A`, `S`, `D` və ya Klaviaturanın `Ox Düymələri`: İlanı istiqamətləndir
- `Space`: Turbo Nitro Sürəti (basıb saxlayın)
- `P` və ya `Esc`: Fasilə (Fasilə menyusundan da birbaşa Zərrələr Kodeksini aça bilərsiniz)

---

## ✦ Təsir (Game Feel) Sistemi

Hər təmasın çəkisi var — kamera, vaxt, səs və cihaz birlikdə reaksiya verir:

- **Telegraphing**: divara, monolitə və ya öz gövdənə dəymədən 1–3 addım əvvəl hədəf çərçivəsi yanır; divarda isə **bütün kənar yox, ilanın yaxın olduğu hissə** (başın proyeksiyası ətrafında ~4 xanalıq radial parıltı + qısa isti seqment) işıqlanır. İntensivlik sub-xana dəqiqliyi ilə hamar artır. Dönüb təhlükədən qaçdıqda indikator bir kadrda silinmir — ~400 ms-də sönür, sönük boz rəngə keçir, arxasında kesikli bir "bağ" qalır və boz reticle-ın özü dönüşün işə yaradığını bildirir — **yazı yoxdur**. Near-miss səsi qəsdən pickup/achievement tonlarının əksidir: qalxan chime yox, **enən filtrli noise + yumşaq exhale** — "nəfəs alma", "mükafat" deyil. Həm səsin gücü, həm də haptikanın müddəti/gücü **təhlükənin nə qədər yaxın olduğuna görə** dəyişir: uzaqdan qaçış demək olar ki, eşidilməz və hiss olunmaz, son xanadan qaçış isə tam gücdə — beləcə uzun sessiyada yormur.
- **İstiqamətli kamera zərbəsi**: zərbə haradan gəldisə, kamera o tərəfə itələnir (divara dəyəndə əks istiqamətə).
- **Hit-stop və yavaşlama**: ölümdə sandbox ~90 ms demək olar ki, donar; nadir zərrələrdə qısa time-dilation olur.
- **Zoom punch + flash + vignette**: güclü təmasda kadr bir az "çəkilir", ekran işıqlanır, kənarlar rənglənir (ölüm səbəbinə görə qırmızı/mavi).
- **Post-processing**: ağır zərbədə qısa chromatic aberration və radial ghost (Canvas 2D üzərində iki offscreen keçid).
- **Yorğunluq qoruyucusu**: eyni tip zərbə qısa müddətdə təkrarlansa intensivliyi 45%-ə düşür — kombo zamanı kamera "titrək maşına" çevrilmir.
- **Səbəbə görə ölüm səsi**: divar = 808 kick, gövdə = boğuq thud, monolit = metal rezonans, vaxt = soyuq enən ton.
- **Kombo ilə böyüyən intensivlik**: zəncir uzandıqca hər yeyişin mikro-zərbəsi və ambient-ə oktav üstü ritmik qat artır.
- **Səs qatmanları**: chime/riser üzərinə qısa sub-transient və ambient ducking əlavə olunur.
- **Pitch variasiyası**: təkrarlanan səslər random deyil, deterministik olaraq dəyişir — menu click-ləri 5 pilləli "tik-tak" döngüsündə, powerup/turbo 3 variantlı, yemək chime-ı kombo ilə pentatonik pillətlə yüksəlir (maks combo-da iki yuxarı nota arasında parıldayır), near-miss isə yaxınlıqca daha dərin, uzaqca daha yüngül ton verir.
- **Haptika**: mobil titrəmə və gamepad rumble (mövcud olduqda).
- **Obyekt poolingu**: zərrə, dalğa və yazı obyektləri təkrar istifadə olunur — uzun sessiyada GC mikro-stopları yoxdur.
- **Accessibility**: `prefers-reduced-motion` effektləri 30%-ə endirir; `TƏNZİMLƏMƏLƏR → TƏSİR EFFEKTLƏRİ` ilə tam söndürmək olar (localStorage-də saxlanır).

### Canlı tuner

Oyun əsnasında **`[T]`** basaraq GAME FEEL panelini açın: trauma, decay, impulse, zoom, hit-stop, slow-mo, post FX və flash dəyərlərini canlı dəyişib playtest edin. `RESET` defoltlara qaytarır, dəyərlər localStorage-də saxlanır.

Texniki: trayma **kadr başına yox, saniyə başına** azalır (60/120/144 Hz eyni hissi verir), jitter təsadüfi random yerinə çoxlu sinüs dalğaları ilə hamar və təkrarsızdır.

---

## 🌐 Brauzerdə İşə Salmaq
Aktiv server: **[http://localhost:8000/](http://localhost:8000/)**
