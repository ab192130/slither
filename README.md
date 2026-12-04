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
- `Esc`: Ana səhifəyə qayıt

### Ayarlar (hub, bütün oyunlar üçün):
App bar-dakı dişli ikonu bir səhifə açır: **Səs** (profil, ümumi həcm, effektlər, ambient), **Dil və ekran**, **Əlçatanlıq** (hərəkət: sistem / azaldılmış / tam; təsir effektləri). Dəyişikliklər dərhal tətbiq olunur və yadda qalır. Oyundan açılanda oyun dayanır, `Esc` geri qaytarır.

### Oyunun öz tənzimləmələri:
Palitra, ox ilə turbo və agent rəqabəti. İlk sətir, **Sistem ayarları**, hub ayarlarını açır.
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
- **Kombo ilə böyüyən intensivlik**: zəncir uzandıqca hər yeyişin mikro-zərbəsi güclənir və ambient uğultusu sakitcə dərinləşir (əlavə ton və pulsasiya yoxdur).
- **Pickup səsləri**: sintez yox, hər tipin öz **yazılmış səs ailəsi** var (Kenney, CC0; `games/snake/pickup-samples.js`): core = tünd taxta, signal = orta şüşə, solar = ağır zəng, freeze = ağır şüşə, magnet = ağır metal, ghost = güc sahəsi. Hər ailənin variantları növbə ilə çalınır.
- **Pitch variasiyası**: təkrarlanan səslər random deyil, deterministik olaraq dəyişir — menu click-ləri və pickup-lar 5 pilləli döngüdə, agent beat-i və turbo 3 variantlı, pickup zərbəsi hər kombo pilləsində yarım ton qalxır, near-miss isə yaxınlıqca daha dərin, uzaqca daha yüngül ton verir.
- **Haptika**: mobil titrəmə və gamepad rumble (mövcud olduqda).
- **Obyekt poolingu**: zərrə, dalğa və yazı obyektləri təkrar istifadə olunur — uzun sessiyada GC mikro-stopları yoxdur.
- **Accessibility**: `prefers-reduced-motion` effektləri 30%-ə endirir; `TƏNZİMLƏMƏLƏR → TƏSİR EFFEKTLƏRİ` ilə tam söndürmək olar (localStorage-də saxlanır).

### Turbo fazaları (`games/snake/boost.js`)

Sürət ani dəyişir (idarə dəqiqliyi toxunulmazdır), yalnız görüntü və səs rampalanır.

| Faza | Görüntü | Səs: SAKİT | Səs: TAM (defolt) |
|---|---|---|---|
| Alışma | kiçik ağ haça dil bir dəfə çıxır, baş spring ilə uzanır, arxada yarım halqa, kamera zərbəsi | qısa yumşaq thump | sub thump + yuxarı qalxan hava |
| Saxlama | speed streak-lər, nazik bədən, bədənlə axan işıq, kənarlarda sönən grid | — | loop: boğuq axın + yumşaq yanma çıtırtısı + sub, ambient sakitləşir |
| Az enerji (<25) | streak və HUD zolağı qırıq-qırıq olur | tək yumşaq tık | tremolo sürətlənir, ton enir |
| Buraxma | baş sıxılır, dalğa quyruğa gedir | — | enən hava (qısa toxunuşda daha sakit) |
| Bitmə | quyruqda boz tüstü, HUD silkələnir | qısa kar ton | quru "flameout" |
| Rədd | HUD silkələnir, astana tick-i qızarır | bir sakit tık | iki kar tık |
| Hazır | başda bir dəfəlik halqa | — | sakit tək ping |

Dalbadal basışlarda alışma səsi hər dəfə sakitləşir (minimum 30%) və təxminən hər 2.5 saniyəyə bir pillə bərpa olunur.

Turbo yalnız **yeni basışla** yanır: enerji bitəndən sonra düyməni saxlamaq onu təkrar alışdırmır. Pause, ölüm, restart və fokus itkisi turbonu dərhal söndürür. `[T]` panelində `Boost FX` (görüntü, defolt 0.7) və `Boost SFX` (bütün turbo səsləri, çıtırtı daxil, defolt 0.6) ayrıca tənzimlənir.

### Canlı tuner

Oyun əsnasında **`[T]`** basaraq GAME FEEL panelini açın: trauma, decay, impulse, zoom, hit-stop, slow-mo, post FX, flash və boost dəyərlərini canlı dəyişib playtest edin. `RESET` defoltlara qaytarır, dəyərlər localStorage-də saxlanır.

Texniki: trayma **kadr başına yox, saniyə başına** azalır (60/120/144 Hz eyni hissi verir), jitter təsadüfi random yerinə çoxlu sinüs dalğaları ilə hamar və təkrarsızdır.

---

## ♪ Səs profilləri

`TƏNZİMLƏMƏLƏR → SƏS EFFEKTLƏRİ`: **BAĞLI / SAKİT / TAM**. Defolt **TAM**-dır; launcher-dən oyun girib-çıxanda qapı səsi də bu profildə çalınır (0.25 səviyyəsində). SAKİT profili iş saatında, ortaq otaqda oynamaq üçündür. Qayda: səs yalnız ekranın verə bilmədiyini deyir.

| Hadisə | SAKİT |
|---|---|
| Yemək və gücləndirici | tipin öz yazılmış səsi, təxminən 4.5 dB alçaq |
| Achievement | iki qısa ton |
| Təhlükə və near-miss | səssiz, arenadakı reticle kifayətdir |
| Agent sessiyasının başlaması / bitməsi | səssiz (çağırılmamış səs yoxdur) |
| Rəqib agentin zərrə yeməsi | küt, aşağı tək ton (260 ms-lə limitli, yalnız oyunda) |
| Oyun başlanğıcı | yalnız menyu təsdiqi |
| Ölüm | bir yumşaq zərbə |
| Ambient | bağlı (ayrıca açıla bilər, seçim yadda qalır) |

Aşağıdakı **Təsir Sistemi** bölməsindəki zəngin səs təsvirləri **TAM** profilinə aiddir.

---

## ◈ HUD Dizayn Sistemi

HUD oyunun üzərində veb-overlay deyil, oyunun öz qatıdır. Üç zona və üç hərəkət sürəti var:

- **Sol — kimlik**: dominant xal (yeyişlə `0.97 → 1.16 → 1.03 → 1` anticipation + follow-through pop), rekord isə "ghost" rəqəmdir; yalnız rekordun 90%-nə çatanda işıqlanır, keçəndə `↑` ilə qeyd olunur.
- **Mərkəz — vəziyyət**: bütün aktiv gücləndiricilər eyni anda göstərilir; hər biri **ikon + boşalan halqa + saniyə** (kiçik ekranda yalnız halqa). Tam lokalizasiya olunmuş ad `title`/`aria-label`-dədir — görünən HUD cümlə daşımır. Taym-atak eyni dildə seqmentli halqaya çevrilib.
- **Sağ — resurslar**: kombo rəqəmi boşalan halqanın içində (1× olduqda sönük); turbo zolağı `scaleX` ilə hərəkət edir və **10 vahidlik aktivasiya astanası** kiçik tick ilə işarələnib. Astana keçildiyində başın üzərində bir dəfəlik ağ impulslu halqa çırpılır — davamlı yanıb-sönmə yoxdur.
- **Diegetic qat**: kombo, başın ətrafında qalın (≥2.5 px) parıldayan doldurulma yayı, solğun track və yayın ucunda ağ nöqtə ilə oxunur; üstündə isə dik **`3x`** etiketi mənanı açıq edir. Turbo-hazır siqnalı da başdadır. Göz arenadan ayrılmır; təhlükə indikatoru da dünyadadır (`drawDanger`).
- **Tokenlar**: `--pw-speed / --pw-freeze / --pw-magnet / --pw-ghost` rəngləri `style.css :root`-da, `HUD_POWERUPS` xəritəsi `games/snake/game.js`-də; `--hud-meter / --hud-soft` vaxtları isə 150 / 300 ms (giriş 200, çıxış 140 ms). Bir rəng iki məna daşımır.
- **Texniki**: `updateHUD()` dirty-checked — dəyişməyən dəyərlər üçün DOM-a yazılmır; zolaqlar `width` əvəzinə `transform: scaleX()` istifadə edir; HUD heç bir pointer event qəbul etmir. HUD `#canvas-wrapper`-in içində, bütün modalların altındadır və **yalnız `PLAYING` vəziyyətində görünür** — pause, ölüm və menyuda çərçivəni tərk etmir. `prefers-reduced-motion` pop və keçidləri söndürür.
- **Kinetik ux**: HUD dünya ilə **eyni fizikanı, yarım amplitudu** paylaşır. `--hud-time-scale` hər kadrda oyundan törəyir: turbo keçidləri 1.3× sürətləndirir, freeze 0.75×, slow-mo və hit-stop yavaşladır, `[T] → Decay` də HUD-ə təsir edir. Yalnız ağır hadisələrdə (spawn / solar / death) üç HUD zonası zərbəyə **1–2 px əks istiqamətdə** yay kimi cavab verir; hər yeyişdə yox. Gücləndirici çipi arenada alındığı xanadan 8 px sürüşərək yerinə oturur. Giriş 200 ms, çıxış 140 ms + yuxarı sürüşmə — modal özü 250 ms-də gəlir, aralarında nefəs boşluğu var. Kombo 1× və turbo hazır olmayanda HUD demək olar kiə hərəkətsizdir (ambient nəbz yoxdur).
- **Validasiya**: 5 saniyəlik baxış testi — "Xal? Turbo hazırdırmı? Təhlükə haradan gəlir?" suallarına səhv cavab verilirsə, iyerarxiya yenidən nəzərdən keçirilir.

---

## ▣ Struktur: qabıq və oyunlar

App bir neçə oyunu daşıyacaq. Hər oyunun ortaq istifadə etdiyi hissə **qabıqdadır**, oyunun özünə aid olan hər şey isə öz qovluğunda:

```
shell/
  storage.js      localStorage namespace: hub.shell.* və hub.games.<id>.*
  shell.js        dil, aktiv oyun, oyun modullarının qeydiyyatı
  home.js         ana ekran: fokuslanan oyunun tam fonu, mətn bloku, 2+ oyunda shelf, ox/gamepad naviqasiyası
  onboarding.js   ilk açılış axını, coach mark-lar, hintOnce(key, fn)
  appbar.js       üst panel: Ana səhifə, Agentlər [G], Geri; masaüstündə pəncərə düymələri
  audio.js        səs mühərriki
  agent-link.js   agent sidebar-ı və bridge müştərisi (heç bir oyundan asılı deyil)
games/snake/
  index.js        Shell.register({ id, title, description, cover, stats, agentHint, liveCanvas?, mount, pause, resume, unmount })
  cover.webp      ana ekran üçün oyundan əsl kadr (canlı fon yoxdursa həmin görünür)
  game.js, rivals.js, boost.js, particles.js, pickup-samples.js, codex-demo.js
```

Oyun paylaşılan hər şeyi `mount(root, ctx)` vasitəsilə alır: `ctx = { shell, agents, storage, audio, onboarding }`. Oyun localStorage-a birbaşa yazmır, `ctx.storage` istifadə edir. Köhnə `slither_*` açarları ilk açılışda bir dəfə yeni namespace-ə köçürülür və silinmir, ona görə köhnə versiyaya qayıtmaq mümkündür.

Qabıq ekranları müasir desktop app-lərin praktikasına əsaslanır (istinad: Magnific desktop): neytral boz fon, ağ əsas düymələr, tək şrift (Geist), adi hərflər, dekorativ etiket yoxdur. Brend amber yalnız ilk açılış işığında və loqoda istifadə olunur. Loqo hələlik müvəqqətidir.

- **Splash:** yüklənmə zamanı boş pəncərə və ortada loqo.
- **İlk açılış** (bir dəfə, bütün pəncərəni tutur, `Esc` və ya **Keç** ilə atlanır):
  - Birinci ekranda bir cümlə və bir düymə var: **Sessiyaları tap**.
  - İkinci addım izah etmir, işi görür: tapılan sessiyaları canlı siyahı kimi göstərir.
  - Brauzerdə bridge qoşulmayıbsa `node bridge.js` əmri və **Kopyala** düyməsi çıxır. Bridge qoşulan kimi siyahı görünür.
- **Ana ekran:** fokuslanan oyunun əsl kadrı bütün arena sahəsini doldurur (üstündən qaralan gradient, blur yoxdur). Sol altda başlıq, bir cümlə, statistika və **Oyna** düyməsi. İki və daha çox oyun olanda altda **Bütün oyunlar** shelf-i çıxır; tək oyunda shelf yoxdur. `←` `→` (və ya gamepad d-pad / sol çubuq) fokusu köçürür, `Enter` / `Space` (gamepad **A**) fokuslanan oyunu açır. Siçanla başqa tile-a klik fokusu köçürür, fokuslanmış tile-a klik oyunu açır. Solda sakit agent siyahısı: "Agentlər N", hər sətirdə nöqtə, provayder, ad, vaxt. Fon standart olaraq canlıdır: oyun title ekranında öz arenasını işlədir (`liveCanvas()`), ana ekran onu 30 fps ilə cover-in üstündən göstərir; işləyən agentlər arenada rival ilan kimi görünür. Statik cover yalnız `prefers-reduced-motion` varsa, tab gizlidirsə və ya oyunun hook-u yoxdursa qalır. Oyuna giriş və ana ekrana qayıdış qaralma və zoom ilə olur: çıxan ekran qaralarkən sizə doğru böyüyür, qısa qara an, sonra gələn ekran 0,95-dən yerinə oturur (`--door-*` dəyişənləri). Ana ekranın arxasında oyun yalnız fonu üçün çəkir (30 fps), yoxsa kadr atlayır.
- Oyun ilk dəfə seçiləndə qoşulur və qoşulu qalır. Slither-in title ekranından `Esc` ilə və ya **ANA SƏHİFƏ** bəndi ilə geri qayıdılır.
- **Coach mark:** ana ekranda ilk dəfə işləyən agent görünəndə kiçik bir popover onun sidebar sətirinə işarə edir: kadr, bir cümlə və **Anladım** düyməsi. Bağlananda bir daha göstərilmir. Oyunların öz bir dəfəlik ipucuları üçün `ctx.onboarding.hintOnce(key, fn)` istifadə olunur.

"Görülüb" bayraqları `hub.shell.seen.<key>`-də saxlanır: `welcome`, `coach.agent`.

Hələlik ilan oyununun DOM-u (HUD, menyular) `index.html`-dədir.

---

## 🌐 Brauzerdə İşə Salmaq
Aktiv server: **[http://localhost:8000/](http://localhost:8000/)**

---

## ◉ AGENT LINK — iş gedərkən oyun

Konsept: Claude Code lokal agentləri işləyərkən boş vaxt əyləncəli dəyərləndirilir. Arenadakı hərəkət agentlərin real fəaliyyətindən qidalanır.

### İşə salmaq
```powershell
node bridge.js
```
Sonra oyunu aç: **[http://localhost:8000/](http://localhost:8000/)**. Bridge avtomatik qoşulur. Qapalı olduqda oyun klassik Attract Mode-da tam işləyir.

- `http://127.0.0.1:8787/health` — bridge vəziyyəti
- `[G]` — NEURAL LINK panelini aç / bağla (localStorage-də saxlanır)
- `?agentBridge=http://...:8787/events` — alternativ ünvan

### Xəritə
| Agent hadisəsi | Oyunda |
|---|---|
| Tool uğuru | Rəngli **signal zərrəsi** (+25 xal, turbo +18) |
| Tool xətası | Qırmızı zərbə dalğası (oyunçu cəzalandırılmır) |
| Token axını (`output_tokens`) | Turbo zolağına kiçik əlavə |
| Agent sessiyası | Panelində canlı AGENTS / TOK/s / TOOLS sayğacları + arenada **rəqib ilan** (hər sessiya üçün bir, üstündə qısa ID) |
| Tool çağırışı | Həmin agentin rəqib ilanı qısa sürət impulsu alır |

Rəqib ilanlar toqquşdurmur (oyunçu cəzalandırılmır); `PLAYING` zamanı yarımşəffaf fon qatı kimi çizilir, menyu ekranında isə tam parlaqdır. Yeni **Agent Signal** entitysi `KVANT KODEKSİ → AGENT LINK` bölməsində tam təsvir və animasiyalı preview ilə izah olunur; yeyəndə üzən yazıda tool adı görünür (məs. `+25 Edit`).

Rənglər: `Read` mavi, `Edit/Write` yaşıl, `Bash` narıncı, `Grep/Glob` bənövşəyi, `Web*` sian, `MCP` açıq sian.

### Panel UX — sessiya həyat dövrü (Sega arcade + Higgsfield prizması)

NEURAL LINK artıq xam log deyil, **vəziyyət maşınıdır**. Transport statusu (`LIVE/DESKTOP`) kiçik bir qeydə endirilib; əsas diqqət agentlərin fazasındadır:

```
○ AGENT GÖZLƏNİR        → boş vəziyyət, heç nə baş vermir
● AGENT İŞLƏYİR         → ən az bir sessiya aktiv (yaşıl nəbz)
✓ SESSİYA BİTDİ         → son 8 saniyədə bitmə var (kəhrəba)
```

### Sessiya reyestri (real adlar)

Panel artıq yalnız "canlı hadisə" axını deyil, **davamlı sessiya reyestridir**. Üç lokal agentin read-only izləri birləşdirilir:

- **Claude Code:** `~/.claude/projects/**/*.jsonl` — tool/token fəaliyyəti (hər sətir sessiyanı "aktiv" edir, təkcə tool çağırışı deyil); `~/.claude/sessions/*.json` — agentin yazdığı **real sessiya adı** (`src-b0`, `shadcn-audit-5a`, `boriaui-e6` …), `status`, `cwd` və `updatedAt`.
- **OpenCode:** canlı sessiyalar `~/.local/share/opencode/opencode.db` SQLite cədvəllərindən (`session_v2`, `session_message`) oxunur; köhnə sessiyalar isə `storage/session/**/*.json` (ad, proyekt, `time.updated`) + `part/**/*.json` (`type:"tool"`, `state.status`) + `message/**/*.json` (`tokens.output`) qovluğundan gəlir.
- **Codex:** `~/.codex/sessions/**/*.jsonl` (`session_meta`, `function_call` / `function_call_output`, `token_count`, `task_complete`).

Hər sessiya `c:` / `o:` / `x:` prefiksi ilə ayrılır: panel satırında **CL / OC / CX** nişanı, arena etiketində isə qısa provider kodu görünür. OpenCode və Codex-də bitmə `state.status` / `task_complete` hadisəsindən və ya 9 s fəaliyyətsizlikdən çıxarılır — əlavə reyestr faylı tələb olunmur.

Nəticə: bağlanma anından etibarən **bütün açıq sessiyalar** görünür, hətta heç bir tool işlətməsə belə:

```
ÜMUMİ 11   AKTİV 0   GÖZL. 11   BİTİB 0
○ SESSİYA AÇIQ · GÖZLƏYİR
  ○ src-b0          GÖZLƏYİR   stockfill/src
  ○ boriaui-e6      GÖZLƏYİR   private/boriaui
  ✓ shadcn-audit-5a BİTDİ      boriaui/shadcn-audit
  +7 sessiya daha
```

Fazalar: **AKTİV** (transkript yazılır), **GÖZLƏYİR** (sessiya açıq, 9 s fəaliyyət yoxdur), **BİTDİ** (`type:"result"` və ya reyestr statusu `done/exit/closed`). Bitmiş sessiyalar da reyestrdə qalır və panelə yazılır — oyunçu "ümumi N, biri işləyir, biri gözləyir, biri bitib" mənzərəsini görür. Yalnız **aktiv** sessiyalar arenada rəqib ilan kimi çizilir; gözləyən və bitmiş olanlar panelin özündə qalır.

Hər sessiya kartında real ad, faza, yaş, proyekt yolu və **fəallıq zolağı** var. Hadisə lentində vaxt möhürü əvəzinə məna var: `+ BAŞLADI`, `› Edit ✓ src-b0`, `! Bash ✕`, `✓ BİTDİ`.

Screenshot: `rival-shot.png`.

**Kinetic UX:** keçidlər oyunun mövcud game-feel sisteminə bağlıdır, lakin yalnız *hadisə* zamanı işləyir (ambient Yanıb-sönmə yoxdur):
- sessiya başlayanda → mavi doğuş dalğası, `AGENT ONLINE` yazısı, yumşaq riser;
- sessiya həqiqətən bağlananda → kəhrəba partlayış, `SESSION COMPLETE`, qısa 120 ms slow-mo + chime;
- tool xətası → qırmızı impuls, oyunçu cəzalandırılmır.

**Səs qaydası:** home oyunu örtdüyü müddətdə beat-lər tam səssizdir (home səssizdir). Turn sərhədi (`complete` / `stop` / `result`) sessiya bitişi sayılmır — yalnız həqiqi bağlanma (`closed`) chime alır, o da 2.5 saniyəlik qlobal limitlə. Açılışda tapılan köhnə sessiyalar `silent` gəlir və heç bir səs/parıltı yaratmır. Hamısı `TƏSİR EFFEKTLƏRİ` açarına və `prefers-reduced-motion`-a tabedir. Backend `session.start` / `session.end` hadisələrini həm `bridge.js`, həm də Rust tərəfdə emissiya edir (bitmə `type:"result"` xəttindən və ya 9 s idle-dan sonra).

### Rəqib ilanlar və resurs rəqabəti

Rəqib ilanlar oyunçunun **eyni siluetini** daşıyır: sub-piksel interpolyasiya, axıcı gövdə, ellips baş və qoşa optik sensor. İncə fərqlər onları "başqa agent" kimi oxunur qılar: agentə görə rəng, üst-üstə düşən seqmentlərin muncuq izi ilə yarımşəffaf çizim və başın üstündə qısa ID (`SRC·`, `SHAD…`).

**Rollar** (`games/snake/rivals.js`): rəng sessiyanı göstərir, forma və hərəkət isə onun hazırda nə etdiyini. Rolu `shell/agent-link.js` son 8 tool çağırışından oxuyur (oyundan asılı deyil): ilk rol üçün eyni növdən 2, dəyişmək üçün 5 çağırış lazımdır. `Agent / Task` işləyərkən (ən azı 20 s) rol Dirijor olur.

| Rol | Tool | Oyunda |
|---|---|---|
| Kəşfiyyatçı | Read, Grep, Glob | nazik, mote-u uzaqdan görür, marşrut nöqtələri və skan halqası |
| Qurucu | Edit, Write | qalın, uzun (11), yavaş; udduğu mote gövdədən keçir |
| İcraçı | Bash, PowerShell | düz xəttdə dash, arxada iz |
| Səyyah | WebFetch, WebSearch | yaxın mote-u özünə çəkir |
| Dirijor | Agent, Task | iki kiçik köməkçi ilan; onlar mote yemir |

**Səviyyələr:** sessiyanın uğurlu tool çağırışları onu yüksəldir (10 çağırışda 2, 30 çağırışda 3; oyun açıq olduğu müddətdə sayılır). Səviyyə adın yanında nöqtələrlə görünür, yüksələndə bir dəfə halqa çıxır. Yüksək səviyyə daha uzun və bir az sürətlidir; Kəşfiyyatçı 2-dən marşrut çəkir, İcraçı 2-dən dash edir, Səyyahın radiusu və Dirijorun köməkçi sayı səviyyə ilə böyüyür. Uğursuz çağırışda həmin ilan ~1 saniyə səndələyir.

**Rəqabət** (`TƏNZİMLƏMƏLƏR → AGENT LINK`, yadda qalır):

| Ayar | İki yemək arası | Oyun zamanı |
|---|---|---|
| SAKİT | 2.4 s | yalnız agent signal zərrələri; core oyunçunundur |
| STANDART (defolt) | 1.1 s | signal və core; oyunçuya ≤4 xana yaxın core toxunulmaz |
| SƏRT | 0.7 s | signal və core; toxunulmaz zona ≤2 xana |

Fasilədə rəqiblər donur.

Rolu olmayan sessiya adi görünüşdə qalır. Bütün rəqiblər ən qısa yolu axtarır, monolitlərdən qaçır və eyni mote-un dalınca ikisi getmir. Tool tarixçəsi oxunmadığı üçün rol oyun açıldıqdan sonrakı çağırışlarla yaranır.

Onlar artıq **pickup uğrunda rəqabət edirlər**:
- `signal` və `core` zərrələrini yığa bilərlər; yeyəndə kiçik partlayış + `SRC +1` yazısı görünür;
- **gücləndiricilər** (`solar / flux / magnet / ghost`) onlara qadağandır — oyunçunun əlində qalır;
- oyunçunun burnunun altındakı (≤4 xana) `core` zərrələrinə toxunmurlar;
- hər rəqibin 1.1 s yemək cooldown-u var — arena "süpürülmür"; yedikləri zərrənin yerinə dərhal yeni `core` doğulur, arena heç vaxt pickupsız qalmır.
- rəqib yeyəndə oyunçununkindən aşağı, küt və qlobal olaraq 260 ms-lə limitlənmiş bir ton eşidilir (yalnız `PLAYING` və pəncərə fokusda olduqda); SAKİT profilində tək yumşaq ton, TAM profilində iki detunelənmiş pluck.

**Nəticələr:** iki yerdə görünür, heç biri oyunu kəsmir.

- Rəqib arenadan çıxanda (iş bitəndə və ya sessiya bağlananda) dağıldığı yerdə qısa etiket qalır: `ad •• · 7 mote`. Heç nə yeməyibsə, səssiz gedir.
- `Session Report`-da **Arena Payı**: həmin oyunda toplanan mote-ların sənin və agentlərin arasında bölgüsü. Sən həmişə birincisən (bu reytinq deyil), ən çox yeyən 4 agent göstərilir, qalanı bir sətirdə cəmlənir. `✓` arenadan çıxmış sessiyadır, `OC` / `CX` nişanı isə agentin mənşəyini bildirir (Claude nişansız qalır). Heç bir rəqib mote götürməyibsə, bölmə gizlənir.

Panel flash-ı aradan qaldırılıb: siyahı və hadisə lentinin HTML-i yalnız **dəyişəndə** DOM-a yazılır; giriş animasiyası çıxarılıb, yalnız faza nəbzi qalır.

### Məxfilik
`bridge.js` yalnız **metadata** oxuyur və ötürür: tool adı, uğur bayrağı, token sayğacları, sessiyanın qısa ID-si, provider və proyekt etiketi (yolun son iki hissəsi). Prompt mətnləri, kod, tam fayl yolları, tool input/output **heç vaxt** şəbəkəyə çıxmır. Server yalnız `127.0.0.1`-ə bağlanır; bütün mənbələr read-only oxunur. Heç bir qlobal hook / settings dəyişikliyi tələb olunmur.

Mənbə qovluqlarını dəyişdirmək üçün mühit dəyişənləri: `CLAUDE_PROJECTS_DIR`, `CLAUDE_SESSIONS_DIR`, `OPENCODE_STORAGE_DIR`, `OPENCODE_DB_PATH`, `CODEX_SESSIONS_DIR`.

---

## ☁️ Vercel-ə deploy

**Oyun: bəli. Agent Link: indiki qaydada xeyr.**

Səbəb: `bridge.js` sənin kompüterində uzunömürlü Node prosesi olaraq `~/.claude`, `~/.local/share/opencode` və `~/.codex` qovluqlarını oxuyur. Vercel serverless funksiyalarında nə sənin ev qovluğun, nə davamlı proses, nə də SSE üçün açıq saxlanılan bağlantı var. Statik fayllar Vercel-ə problemsiz qurulur, lakin brauzer `127.0.0.1:8787`-ə qoşula bilmədiyi üçün panel `OFFLINE` qalır və oyun klassik rejimdə işləyir (heç nə sınmır).

### İşlətmək üçün seçimlər

1. **Yerli oyun (tövsiyə):** `python -m http.server 8000` + `node bridge.js` — tam funksional.
2. **Vercel + lokal bridge:** Oyun Vercel-də, bridge evdə açıq qalsın. Brauzerə ünvanı ver:
   `https://<sayt>.vercel.app/?agentBridge=https://<tunnel>/events`
   Burada `<tunnel>` evdəki 8787 portuna açılan **TLS tüneli** olmalıdır (Cloudflare Tunnel / ngrok / Caddy + Let's Encrypt). Birbaşa `http://127.0.0.1:8787` HTTPS səhifəsindən **mixed-content** səbəbiylə bloklana bilər — etibarlı deyil.
3. **Bridge-i VPS-də işlətmək:** Yalnız transkriptlər oradadırsa məna daşıyır; əks halda ev maşını tələb olunur.
4. **Hook əsaslı alternativ:** Agent hookları lokal eventləri Vercel API route-a POST edə bilər, amma bu qlobal `settings.json` dəyişikliyi tələb edir (bu prototip qəsdən read-only qalıb).

Ünvan həmçinin `localStorage.slither_agent_url` ilə də təyin edilə bilər; dəyişdikdən sonra səhifəni yeniləyin.

## 🖥️ Tauri Desktop App (əsas desktop versiyası)

Ayrı bridge prosesi lazım deyil: Rust backend transkriptləri birbaşa oxuyur, WebView eyni oyunu göstərir. Mixed-content, tunnel, əlavə server yoxdur.

### Qurmaq və işlətmək (Turborepo)

Kökdə pnpm workspaces + Turborepo quruluşu: `apps/desktop` (Tauri backend) və `packages/hub` (statik veb + testlər). Turbo əvvəlcə hub-ın `dist/` çıxışını, sonra desktop binary-ni qurur.

```powershell
pnpm install    # bir dəfə: turbo + puppeteer-core
pnpm build      # hub dist → apps/desktop/src-tauri/app → cargo build --release
pnpm start      # build + release app-i açır (və ya: pnpm run run)
pnpm dev        # debug build + app-i açır
```

Veb fayllarında (`packages/hub/shell/`, `packages/hub/games/`, `index.html`, `style.css`) dəyişiklik edəndə `pnpm build` kifayətdir. Yalnız veb çıxışını yeniləmək lazımdırsa: `pnpm sync`.

Backend testləri:
```powershell
pnpm test:rust   # metadata-only + cold-start testləri
```

Hub kontrakt testləri (shell ↔ oyun: unmount-da DOM, dinləyici, abunə və səs qalmır; qapı səsi və fade; pause qaydası). Real səhifəni headless Chrome-da `packages/hub/tests/stub-game.js` adlı ikinci oyunla işlədir. Chrome tapılmasa `CHROME_PATH` təyin edin:
```powershell
pnpm test       # ~70 s
```
Tətbiqin özü build və asılılıq olmadan işləməyə davam edir.
Release exe ~9.2 MB, native WebView2 render. Screenshot: `tauri-shot.png`; lifecycle fazaları: `ux-work.png` (İŞLƏYİR) və `ux-done2.png` (BİTDİ). Panel statusu `DESKTOP`.

### Necə işləyir
- `apps/desktop/src-tauri/src/main.rs` — `bridge.js`-in Rust portu: Claude/OpenCode/Codex mənbələri read-only, 400 ms poll, 9 s sessiya idle, 5 s token window.
- `packages/hub/shell/agent-link.js` Tauri mühitini avtomatik tanıyır və SSE əvəzinə `invoke('agent_snapshot')` ilə 500 ms-də sorğu atır. Hadisə axını və oyun inteqrasiyası dəyişməz.

### Electrobun arxivi

Electrobun variantı aktiv layihədən çıxarıldı; tam surəti `D:\.tmp\opencode\electrobun-backup\` altında saxlanılır (Hutch devkit və build artefaktları istisna). Geri qaytarmaq üçün qovluğu köçürüb `node sync-electrobun.js` + `hutch electrobun build --env=stable` kifayətdir.

---

## 📦 Dostlarla paylaşma / public release

- **Windows imzalama:** Tauri `tauri.conf.json` → `bundle.windows` altında `certificateThumbprint`, `digestAlgorithm` və `timestampUrl` ilə imzalanan MSI/NSIS build yarada bilər. Kod sertifikatı (SmartScreen reputasiyası üçün EV tövsiyə olunur) lazımdır — bu şərt hər frameworkdə eynidir.
- İmzasız build yalnız lokal istifadədə problemsizdir; başqasına göndərəndə SmartScreen xəbərdarlığı gözlənilir.
- **Updater:** Tauri üçün `@tauri-apps/plugin-updater` əlavə edilə bilər (imzalı manifest tələb edir); hazırda qurulmayıb. Arxivdəki Electrobun variantında `release.baseUrl` ilə SHA-256 checksum + delta patch mexanizmi hazır idi.
- Məxfilik qaydası dəyişməz: yalnız metadata, heç bir prompt/kod/fayl yolu.
