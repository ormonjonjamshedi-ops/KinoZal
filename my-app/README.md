# KinoZal

Афиша ва фармоиши билет барои кино, консерт ва мултфилм. Интерфейс бо Next.js, TypeScript ва shadcn/ui сохта шудааст. API-и алоҳидаи Node.js маълумот ва фармоишҳоро дар SQLite нигоҳ медорад.

## Оғоз дар PowerShell

Node.js 24.12 ё болотар лозим аст. Дар терминали аввал API-ро оғоз кунед ва барои админ калид таъин кунед.

```powershell
Set-Location 'C:\Users\user\Desktop\Node.js\kino-backend'
npm ci
$env:KINO_ADMIN_KEY = '<рамзи шахсии админ>'
npm run dev
```

Дар терминали дуюм frontend-ро оғоз кунед. Насби вобастагиҳо танҳо дар оғози кор лозим аст.

```powershell
Set-Location 'C:\Users\user\Desktop\Next.js\my-app'
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

- Афиша — [127.0.0.1:3000](http://127.0.0.1:3000)
- Намоиши намунавӣ — [Avengers: Doomsday](http://127.0.0.1:3000/events/snow-echo)
- Залҳои 3D — [VIP](http://127.0.0.1:3000/halls/vip), [Pro](http://127.0.0.1:3000/halls/pro), [Оддӣ](http://127.0.0.1:3000/halls/standard)
- Воридшавӣ — [127.0.0.1:3000/login](http://127.0.0.1:3000/login)
- Панели админ — [127.0.0.1:3000/admin](http://127.0.0.1:3000/admin)
- Ҳисоби корбар — [127.0.0.1:3000/user](http://127.0.0.1:3000/user)

Next.js бо Axios аз `http://127.0.0.1:4100` маълумот мегирад. Барои API дар суроғаи дигар, `KINO_API_URL`-ро дар муҳити Next.js таъин кунед. Вақтҳо бо минтақаи вақти Душанбе нишон дода мешаванд.

## Сохтори frontend

`app` суроғаҳои сомонаро месозад. Дар `(kino)` ҳамаи саҳифаҳои KinoZal тарҳ ва паймоиши муштарак доранд. `[id]` қисми тағйирёбандаи суроға аст, масалан `vip` дар `/halls/vip`.

| Файл ё ҷузвдон | Вазифа |
| --- | --- |
| `app/layout.tsx`, `app/globals.css` | Сохтори асосии HTML, шрифтҳо ва рангҳои сомона |
| `app/(kino)/layout.tsx` | Сарлавҳа, паймоиш ва интихоби забон барои саҳифаҳои KinoZal |
| `app/(kino)/page.tsx` | Афиша ва рӯйхати залҳо |
| `app/(kino)/events/[id]/page.tsx` | Тафсилоти намоиш, трейлер, сеансҳо ва формаи билет |
| `app/(kino)/events/[id]/actions.ts` | Санҷиши формаи билет ва фиристодани фармоиш ба API |
| `app/(kino)/halls/[id]/page.tsx` | Маълумот ва модели 3D-и як зал |
| `app/(kino)/login/page.tsx`, `login/actions.ts` | Формаи воридшавӣ, гирифтани сеанс ва гузариш ба саҳифаи ҳисоб |
| `app/(kino)/user/page.tsx` | Саҳифаи корбар |
| `app/(kino)/admin/page.tsx`, `admin/actions.ts` | Бор кардани омор ва фиристодани илова, таҳрир ва ҳазфи намоишҳо |
| `not-found.tsx` дар `events/[id]` ва `halls/[id]` | Саҳифаи 404 барои намоиш ё зали ёфтнашуда |
| `components/kino/event-catalog.tsx`, `cinema-reel.tsx`, `event-trailer.tsx` | Ҷустуҷӯ ва карусел, видеои афиша ва плеери трейлер |
| `components/kino/booking-form.tsx`, `hall-scene.tsx` | Интихоби билет ва идораи модели 3D |
| `components/kino/login-form.tsx`, `account-layout.tsx`, `locale-provider.tsx` | Формаи логин, тарҳи ҳисоб ва ивазкунандаи забон |
| `components/kino/admin/dashboard.tsx`, `event-editor.tsx` | Панели омор ва формаи таҳрири намоиш |
| `components/ui/`, `lib/utils.ts` | Ҷузъҳои shadcn/ui ва якҷо кардани class-ҳои Tailwind |
| `lib/kino/api.ts` | Танзими Axios ва функсияҳо ба монанди `getEvents()`, `getHall(id)` ва `createBooking()` |
| `lib/kino/auth.ts`, `types.ts` | Хондани cookie-и сеанс ва шакли маълумоти API |
| `lib/kino/i18n.ts`, `get-locale.ts`, `format.ts` | Забонҳо, хондани забони интихобшуда ва формати сана, вақт ва нарх |
| `lib/kino/catalog-copy.ts`, `event-media.ts` | Тарҷумаи тавсифҳо, ID-и трейлерҳо ва манбаъҳои расмҳо |
| `public/kino/` | Видеои саҳифаи асосӣ ва тасвири пешнамоиши он |

Вақте корбар афишаро мекушояд, `page.tsx` функсияи `getEvents()`-ро мехонад. Он бо Axios ба `GET /events` дар Node.js дархост мефиристад. Backend маълумотро аз SQLite гирифта, JSON бармегардонад. Next.js аз ин JSON афишаро месозад. Барои фармоиши билет ҳамин роҳ аз `booking-form.tsx` ва `actions.ts` оғоз шуда, ба `POST /bookings` мерасад.

Дархостҳои Axios дар сервери Next.js иҷро мешаванд. Ҳангоми воридшавӣ нишонаи сеанс дар cookie-и `HttpOnly` нигоҳ дошта мешавад. Барои амалиёти админ Node.js нақши сеансро аз нав месанҷад. [Сохтори backend](../../Node.js/kino-backend/README.md#сохтори-backend) · [Дастури Axios](https://axios.rest/pages/advanced/create-an-instance)

## Чӣ гуна билет фармоиш дода мешавад

Намоишро кушоед, сеанс, навъи зал ва шумораи билетҳоро интихоб кунед. Ному насаб ва рақами телефонро ворид кунед. Пас аз тасдиқ рамзи фармоиш, маблағи умумӣ ва бақияи билетҳо нишон дода мешаванд.

Дар `/login` логини админ бо калиди дурусти `KINO_ADMIN_KEY` ба панели админ мебарад. Номи пешфарзи админ `admin` аст ва бо `KINO_ADMIN_LOGIN` иваз мешавад. Ҳар ҷуфти дигари логин ва пароли пуршуда ба саҳифаи корбар мебарад.

Админ намоишҳо, сеансҳо, нарх ва ғунҷоиши залро идора мекунад. Вақте сеанси охирин ба анҷом мерасад, админ барои ҳазфи барнома аз афиша огоҳӣ мегирад. Сабтҳои билетҳои фармоишшуда дар база нигоҳ дошта мешаванд.

Феҳрист 10 филм ва 10 мултфилми воқеӣ, инчунин 10 барномаи намунавӣ бо номҳои сарояндаҳои тоҷик дорад. Ҳар гурӯҳ дар навори уфуқии худгард намоиш дода мешавад ва аз рӯйи ном ҷустуҷӯ мешавад. Санаю нархҳо намунавӣ мебошанд ва фармоиш аз корбар маблағ намегирад.

Забони интерфейсро дар болои саҳифа иваз кардан мумкин аст. Трейлерҳои YouTube дар саҳифаи филм бе садо оғоз мешаванд. Админ метавонад ID-и трейлерро барои филм ё мултфилм иваз кунад. Навори саҳифаи асосӣ аз [Caleb Oquendo](https://www.pexels.com/video/panning-footage-of-rows-of-red-vinyl-chairs-along-the-aisle-stairs-of-a-movie-theater-3134589/) аст.

Манбаъҳои феҳрист аз ҷумла [Disney Movies](https://movies.disney.com/avengers-doomsday), [Illumination](https://www.illumination.com/movie/despicable-me/), [DreamWorks](https://www.dreamworks.com/movies/the-boss-baby) ва [Asia-Plus](https://asiaplus.news/2021/12/11/v-dushanbe-nachalos-glavnoe-muzykalnoe-sobytie-goda-ot-aziya-plyus-tarona-music-award/) мебошанд.
