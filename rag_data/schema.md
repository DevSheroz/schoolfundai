# schools.db - Schema Reference

SQLite database containing Ferghana Region (Фарғона вилояти) school infrastructure data.
Data as of 1 January 2026. Generated from 9 source Excel files via `etl.py`.

---

## Key conventions

- **Boolean/indicator columns** use `1` = yes, `NULL` = no/not applicable.
- **Column names** use ` | ` to separate hierarchy levels (e.g. `Иситиш тизими | Локал тармоғи` = Heating system → Local boiler).
- **Joining tables**: use `"Худуд номи"` (district) + `"Мактаб номи"` (school name) as the composite key. Note: school name format varies slightly (`"1 мактаб"` vs `"1-мактаб"`).
- **District name inconsistencies**: spelling/spacing varies across tables. Use `LIKE` or `TRIM()` when filtering by district. Known variants:
  - Фарғона шаҳри / Фарғона шаҳар / Фарғона  шаҳри
  - Данғара тумани / Данғара тумани (trailing space)
  - Қувасой шаҳри / Қувасой шахар
  - Қўқон шаҳри / Қўқон шахар
  - Сўх туман / Сўх тумани

---

## Tables

### 1. `school_census` - 787 rows, 49 cols
**Main school inventory.** One row per school. The primary reference table - all other tables join to this one.

| Column | Description |
|--------|-------------|
| `т/р` | Sequential number (resets per district - not globally unique) |
| `Худуд номи` | District / city name |
| `МФЙ номи (мфйларда мактаблар бўлмаса ҳам мфйлар номи киритилиши шарт)` | Mahalla (neighbourhood) name |
| `Мактаб номи` | School name/number |
| `Қурилган йили` | Year built (string - some have ranges like "1961-2006") |
| `Қуввати (филиал қуввати қўшилмасин)` | Design capacity (seats, excluding branches) |
| `Бинолари сони` | Number of buildings |
| `Шундан \| Лойиҳа асосида қурилган қувват` | Capacity in purpose-built buildings |
| `Шундан \| Мослаштирилган  қувват` | Capacity in adapted/repurposed buildings |
| `Шундан \| лой пахса, хом ғишт, чўпкори ёки тоғ тоши` | Capacity in adobe/mud-brick buildings |
| `Шундан \| пишган ғишт` | Capacity in fired-brick buildings |
| `Шундан \| темир бетон,  селикат ғишт` | Capacity in concrete/silicate-brick buildings |
| `Ўқувчи сони 2026 йил  1 январ ҳолатига (филиал ўқувчилари қўшилмасин)` | Student count as of Jan 1 2026 (excluding branch students) |
| `Коэффициенти (ёроқли биноларга нисбатан)` | Overcrowding coefficient (students ÷ usable capacity). ≥1.6 = critically overcrowded |
| `Оҳирги марта  таъмирланган йили` | Year of last repair |
| `Шундан \| Таъмир тури` | Last repair type (Кап. таъмир / Реконструкция / Янги қурилиш) |
| `Шундан \| Янги қурилиш сони (қувват)` | New construction capacity added |
| `Шундан \| Реконструкция қўшимча қурилиш сони (қувват)` | Reconstruction capacity added |
| `Шундан \| Мукаммал таъмирлаш сони (қувват)` | Major repair capacity |
| `Том қисми \| Қаттиқ қоплама (шифер, профнастил в.х) \| Жами (кв.м)` | Hard roof total area (m²) |
| `Том қисми \| Қаттиқ қоплама (шифер, профнастил в.х) \| Таьмир талаб қисми (кв.м)` | Hard roof area needing repair (m²) |
| `Том қисми \| Юмшоқ қопламали (мазайка, бетон в.х) \| Жами (кв.м)` | Soft roof total area (m²) |
| `Том қисми \| Юмшоқ қопламали (мазайка, бетон в.х) \| Таьмир талаб қисми (кв.м)` | Soft roof area needing repair (m²) |
| `Фасат қисмини таьмирлаш \| Жами  (кв.м)` | Facade total area (m²) |
| `Фасат қисмини таьмирлаш \| Таьмирталаб қисми  (кв.м)` | Facade area needing repair (m²) |
| `Ички деворларини пардозлаш \| Жами  (кв.м)` | Interior walls total area (m²) |
| `Ички деворларини пардозлаш \| Таъмирталаб ҳажми (кв.м)` | Interior walls area needing repair (m²) |
| `Пол \| жами пол (кв.м)` | Total floor area (m²) |
| `Пол \| Таъмирталаб (кв.м)` | Floor area needing repair (m²) |
| `Пол \| жами линолеум (кв.м)` | Total linoleum floor area (m²) |
| `Пол \| линолеум \| Таъмирталаб (кв.м)` | Linoleum floor area needing repair (m²) |
| `Дераза ромларини ҳолати (ўқув биноларидаги) \| Жами сони` | Total window frames (count) |
| `Дераза ромларини ҳолати (ўқув биноларидаги) \| шундан \| Алюмин ром` | Of which: aluminium frames |
| `Дераза ромларини ҳолати (ўқув биноларидаги) \| шундан \| ёғоч ром` | Of which: wooden frames |
| `Дераза ромларини ҳолати (ўқув биноларидаги) \| Янгилаш (дона)` | Windows needing replacement (count) |
| `Эшик янгилаш (ўқув биноларидаги) \| Жами сони (дона)` | Total doors (count) |
| `Эшик янгилаш (ўқув биноларидаги) \| шундан \| Алюмин ром` | Of which: aluminium doors |
| `Эшик янгилаш (ўқув биноларидаги) \| шундан \| ёғоч ром` | Of which: wooden doors |
| `Эшик янгилаш (ўқув биноларидаги) \| Янгилаш (дона)` | Doors needing replacement (count) |
| `Электр тизими ва лампалар ҳолати (ўқув бинода жойлашганлари) \| Ички лампалар сони` | Indoor lamps total (count) |
| `Электр тизими ва лампалар ҳолати (ўқув бинода жойлашганлари) \| шундан \| яроқли` | Of which: working lamps |
| `Электр тизими ва лампалар ҳолати (ўқув бинода жойлашганлари) \| шундан \| яроқсиз` | Of which: faulty lamps |
| `Бузилиши талаб этиладиган бинолар қуввати  (хом-ғишт, лой пахса ёки яроқсиз бинолар)` | Capacity of buildings requiring demolition (m²) |
| `Изоҳ:` | Notes / comments |
| `Яқин масофадаги мактаб … \| Оралиқ масофаси` | Distance to nearest school (km) |
| `Яқин масофадаги мактаб … \| Мактаб рақами` | Nearest school number |
| `Яқин масофадаги мактаб … \| Қуввати` | Nearest school capacity |
| `Яқин масофадаги мактаб … \| Ўқувчи сони` | Nearest school student count |
| `Яқин масофадаги мактаб … \| Коэффициент` | Nearest school overcrowding coefficient |

---

### 2. `school_infra` - 617 rows, 42 cols
**School infrastructure.** Water supply, fencing, cafeteria, gym, toilets, fire safety.

| Column | Description |
|--------|-------------|
| `Худуд номи` | District |
| `Мактаб номи` | School name |
| `Ичимлик суви \| Узлуксиз таъминланган` | Continuous drinking water supply (1=yes) |
| `Ичимлик суви \| Шундан \| Марказлашган` | Of which: centralised water supply |
| `Ичимлик суви \| Шундан \| Локал тизим (артизан, қудуқ.)` | Of which: local well/artesian |
| `Ичимлик суви \| Ташиб келтирилади` | Water is delivered (trucked in) |
| `Артофни ўраш \| Тўлиқ ўралган` | Fully fenced (1=yes) |
| `Артофни ўраш \| Қисман ўралган` | Partially fenced |
| `Ошхона \| Ошхонаси мавжуд` | Cafeteria exists (1=yes, 0=no) |
| `Ошхона \| қуввати` | Cafeteria capacity (seats) |
| `Ошхона \| Лойиҳа асосидаги` | Purpose-built cafeteria |
| `Ошхона \| Мослаштирилган` | Adapted/repurposed cafeteria |
| `Ошхона \| Таъмирталаб` | Cafeteria needs repair |
| `Ошхона \| Мавжуд эмас` | No cafeteria |
| `Буфет \| Буфети мавжуд` | Buffet/canteen exists |
| `Буфет \| Таъмирталаб` | Buffet needs repair |
| `Буфет \| Мавжуд эмас` | No buffet |
| `Фаоллар зали \| Мавжуд` | Assembly hall exists |
| `Фаоллар зали \| Таъмирталаб` | Assembly hall needs repair |
| `Фаоллар зали \| Мавжуд эмас` | No assembly hall |
| `Спорт зал \| Мавжуд` | Indoor sports hall exists (count) |
| `Спорт зал \| Ўлчами \| 9х18 (гим.зали хам киритилади)` | Sports hall size 9×18m (incl. gym) |
| `Спорт зал \| Ўлчами \| 12х24` | Sports hall size 12×24m |
| `Спорт зал \| Ўлчами \| 18х36` | Sports hall size 18×36m |
| `Спорт зал \| Таъмирталаб` | Sports hall needs repair |
| `Спорт зал \| Спорт зали мавжуд эмас` | No indoor sports hall |
| `Ҳожатхона сони \| жами сони` | Total number of toilet blocks |
| `Ҳожатхона сони \| шундан \| ташқи` | Of which: outdoor toilets |
| `Ҳожатхона сони \| шундан \| ички` | Of which: indoor toilets |
| `Ҳожатхона сони \| таъмирталаб` | Toilet blocks needing repair |
| `Ҳожатхона сони \| таъмирталаб \| ташқи` | Outdoor toilets needing repair |
| `Ҳожатхона сони \| таъмирталаб \| ички` | Indoor toilets needing repair |
| `Ҳожатхона сони \| янги қуриш \| сони` | New toilet blocks to be built (count) |
| `Ҳожатхона сони \| янги қуриш \| очколари сони` | New toilet seats to be built |
| `Ҳожатхона сони \| канализация тармоғи мавжуд` | Connected to sewage system |
| `Ҳожатхона сони \| канализация тармоғи мавжуд эмас` | Not connected to sewage system |
| `Ёнғин хавфсизлиги бурчаги \| Мавжуд` | Fire safety corner exists |
| `Ёнғин хавфсизлиги тизими (сигнализация) \| Мавжуд` | Fire alarm system exists |
| `Ёнғин хавфсизлиги тизими (сигнализация) \| Мавжуд эмас` | No fire alarm system |
| `Ёнғинга қарши сув сақлаш ховузи \| Мавжуд` | Fire water reservoir exists |
| `Ёнғинга қарши сув сақлаш ховузи \| Мавжуд эмас` | No fire water reservoir |

---

### 3. `school_heating` - 742 rows, 15 cols
**Heating systems and fuel type per school.**

| Column | Description |
|--------|-------------|
| `Худуд номи` | District |
| `Мактаб номи` | School name |
| `Иситиш тизими \| Марказлашган  иссиқлик манбай` | Centralised heating (district heating network) - rare, ~1% |
| `Иситиш тизими \| Локал тармоғи` | Local boiler system (most common) |
| `Ёқилғи тури \| Табиий газ` | Fuel: natural gas |
| `Ёқилғи тури \| Табиий газ ва кўмир ёқилғисида` | Fuel: gas + coal mix |
| `Ёқилғи тури \| Кўмир ёқилғисида` | Fuel: coal only |
| `Кўмир ёқилғисини сақлаш омбори \| Мавжуд` | Coal storage warehouse exists |
| `Кўмир ёқилғисини сақлаш омбори \| Мавжуд эмас янги қуриш` | Coal storage needed (to be built) |
| `Иситиш тизими ҳолати \| Соз ҳолатда` | Heating system in good condition |
| `Иситиш тизими ҳолати \| қисман таъмирталаб` | Heating system partially needs repair |
| `Иситиш тизими ҳолати \| тўлиқ янгилаш зарур` | Heating system needs full replacement |
| `Иситиш тизими ҳолати \| Иситиш қозонлари сони` | Number of boilers |
| `Иситиш тизими ҳолати \| янги қозонларга алмаштириш сони` | Number of boilers to be replaced |

---

### 4. `school_overcrowded` - 103 rows, 19 cols
**Schools with overcrowding coefficient ≥ 1.6.** Subset of `school_census`.

| Column | Description |
|--------|-------------|
| `Худуд номи` | District |
| `Мактаб номи` | School name |
| `Қуввати` | Design capacity |
| `Шундан \| Лойиҳа асосида қурилган қувват` | Purpose-built capacity |
| `Шундан \| Мослаштирилган  қувват` | Adapted capacity |
| `Шундан \| лой пахса, хом ғишт, чўпкори ёки тоғ тоши` | Adobe/mud-brick capacity |
| `Шундан \| пишган ғишт` | Fired-brick capacity |
| `Шундан \| темир бетон,  селикат ғишт` | Concrete capacity |
| `Ўқувчи сони 2026 йил  1 январ ҳолатига` | Student count Jan 2026 |
| `Коэффициенти (ёроқли биноларга нисбатан)` | Overcrowding coefficient (all ≥ 1.6) |
| `2026 йилда инвестиция дастурига киритилган \| сони` | Included in 2026 investment programme (1=yes) |
| `2026 йилда инвестиция дастурига киритилган \| қўшимча қурилаётган қувват` | Additional capacity being built in 2026 |
| `Инвестиция дастури \| 2027 йил қуввати` | Additional capacity planned for 2027 |
| `Инвестиция дастури \| 2028 йил қуввати` | Additional capacity planned for 2028 |
| `Инвестиция дастури \| 2029 йил қуввати` | Additional capacity planned for 2029 |
| `Изоҳ` | Notes |

---

### 5. `school_new_sites` - 32 rows, 19 cols
**Areas where new schools need to be built.** One row per mahalla/neighbourhood with no school.

| Column | Description |
|--------|-------------|
| `Объект номи ва манзили` | District/city name |
| `МФЙ номи …` | Mahalla name |
| `Ҳудуддаги уй-жойлар сони` | Total households in the area |
| `Кўп қаватли уй-жойлар сони` | Multi-storey apartment units |
| `Якка тартибдаги хонадонлар сони` | Individual houses |
| `Аҳоли сони` | Total population |
| `01.01.2026 йил ҳолатига мактаб  ёшидаги ўқувчилар сони` | School-age children (Jan 2026) |
| `Ҳудуддаги 0-6 ёшгача бўлган болалар сони` | Children aged 0–6 (future pupils) |
| `Янги мактаб қуриш учун ер майдони мавжуд (га) \| мавжуд` | Land available for construction (1=yes) |
| `Янги мактаб қуриш учун ер майдони мавжуд (га) \| ер майдони ўлчами (гектар)` | Land area available (hectares) |
| `Янги мактаб қуриш учун ер майдони мавжуд (га) \| мавжуд эмас` | No land available |
| `Янги қуриладиган қувват (ўқувчи ўрни)` | Planned new school capacity |
| `Яқин масофадаги мактаб … \| Оралиқ масофаси` | Distance to nearest existing school (km) |
| `Шундан \| Мактаб рақами` | Nearest school number |
| `Шундан \| Қуввати` | Nearest school capacity |
| `Шундан \| Ўқувчи сони` | Nearest school student count |
| `Шундан \| Коэффициенти` | Nearest school overcrowding coefficient |

---

### 6. `school_major_repair` - 64 rows, 19 cols
**Schools requiring capital (major) repair.** Subset of `school_census`.

| Column | Description |
|--------|-------------|
| `Худуд номи` | District |
| `Мактаб номи` | School name |
| `Қурилган йили` | Year built |
| `Қуввати` | Capacity |
| `Ўқувчи сони 2026 йил  1 январ ҳолатига` | Student count Jan 2026 |
| `Коэффициенти (ёроқли биноларга нисбатан)` | Overcrowding coefficient |
| `Оҳирги марта таъмирланган йили` | Year of last repair |
| `Шундан \| Таъмир тури` | Repair type (Реконструкция / Мукаммал / Янги қурилиш) |
| `2026 йилда инвестиция дастурига киритилган` | Included in 2026 investment programme |

---

### 7. `branch_census` - 35 rows, 45 cols
**Branch school inventory.** Same structure as `school_census` but for branches (филиал). Key extra column:

| Column | Description |
|--------|-------------|
| `МФЙ номи` | Mahalla name |
| `Объект номи` | Branch name (e.g. "11-мактаб филиали") |
| `Балансда сақловчи \| ўз балан-сида` | On school's own balance sheet |

---

### 8. `branch_infra` - 41 rows, 35 cols
**Branch school infrastructure + heating combined.** Columns follow the same patterns as `school_infra` and `school_heating`.

---

### 9. `school_sports` - 929 rows, 17 cols
**Outdoor sports grounds per school.**

| Column | Description |
|--------|-------------|
| `Худуд номи` | District (extracted from grouping rows - use for joins) |
| `Ҳудудлар ва муассаса номи` | School name |
| `Мактаблар сони` | School count (always 1 per row) |
| `шундан спорт турлари бўйича \| футбол \| сони` | Football pitches (count) |
| `шундан спорт турлари бўйича \| футбол \| таъмирталаб` | Football pitches needing repair |
| `шундан спорт турлари бўйича \| баскетбол \| сони` | Basketball courts |
| `шундан спорт турлари бўйича \| баскетбол \| таъмирталаб` | Basketball courts needing repair |
| `шундан спорт турлари бўйича \| волейбол \| сони` | Volleyball courts |
| `шундан спорт турлари бўйича \| волейбол \| таъмирталаб` | Volleyball courts needing repair |
| `шундан спорт турлари бўйича \| гандбол \| сони` | Handball courts |
| `шундан спорт турлари бўйича \| гандбол \| таъмирталаб` | Handball courts needing repair |
| `шундан спорт турлари бўйича \| Мини футбол \| сони` | Mini football pitches |
| `шундан спорт турлари бўйича \| Мини футбол \| таъмирталаб` | Mini football pitches needing repair |
| `шундан спорт турлари бўйича \| Мини футбол (сунъий қопламали) \| сони` | Artificial turf mini football pitches |
| `шундан спорт турлари бўйича \| Мини футбол (сунъий қопламали) \| таъмирталаб` | Artificial turf pitches needing repair |
| `шундан спорт турлари бўйича \| Теннис кортлари \| сони` | Tennis courts |

---

## Example queries

```sql
-- Schools with coefficient ≥ 1.6 by district
SELECT "Худуд номи", COUNT(*) as count
FROM school_census
WHERE "Коэффициенти (ёроқли биноларга нисбатан)" >= 1.6
GROUP BY "Худуд номи"
ORDER BY count DESC;

-- Coal-heated schools
SELECT "Худуд номи", "Мактаб номи"
FROM school_heating
WHERE "Ёқилғи тури | Кўмир ёқилғисида" = 1;

-- Schools with no cafeteria
SELECT "Худуд номи", "Мактаб номи"
FROM school_infra
WHERE "Ошхона | Мавжуд эмас" = 1;

-- Join census + heating
SELECT c."Мактаб номи", c."Худуд номи", c."Коэффициенти (ёроқли биноларга нисбатан)",
       h."Ёқилғи тури | Кўмир ёқилғисида"
FROM school_census c
JOIN school_heating h
  ON TRIM(c."Худуд номи") = TRIM(h."Худуд номи")
 AND c."Мактаб номи" = h."Мактаб номи";
```
