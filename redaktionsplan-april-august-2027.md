# Темы статей на апрель–август 2027

Стартовый план публикаций заканчивается 5 апреля 2027. Дальше 20 тем выходят по одной каждый понедельник, с 12 апреля по 23 августа 2027. Так в каждом месяце получается 4–5 статей, как требует ТЗ (4–6 в месяц), и в апреле нет провала после 5-го числа.

Первые пять тем уже написаны и стоят в плане публикаций (`npm run plan`), сайт выпустит их сам в указанные дни. Остальные 15 — темы с планом статьи.

Как выбирал темы:
- ни одна тема не повторяет уже существующие статьи (список в конце). Где есть пересечение, у новой статьи другой поисковый интент, он указан в описании;
- коммерческие запросы («casino schnelle auszahlung», «casino sofortauszahlung» и похожие) остаются только за главной, здесь только информационные темы;
- объём запросов я проверить не могу (нет доступа к сервисам статистики), это гипотезы. После включения индексации сверьте темы с Search Console и Google Keyword Planner и при необходимости поменяйте порядок.

Каждая статья, как и раньше: 1200–2000 слов, блок «Das Wichtigste in Kürze», FAQ, минимум две контекстные ссылки из уже вышедших статей, ссылок на основной сайт нет.

## Апрель 2027

### 12.04 · `no-deposit-bonus-auszahlen` · написана
- **Заголовок:** Bonus ohne Einzahlung auszahlen: Was wirklich geht
- **Главный запрос:** bonus ohne einzahlung auszahlen · **кластер:** Bonus und Bedingungen
- **О чём:** виды бездепозитных бонусов, путь от бонуса до выплаты, отыгрыш, Max Cashout, обязательный депозит перед первой выплатой, расчёт, сколько реально остаётся, типичные ловушки.
- **Ссылки:** на `maximaler-gewinn-bonus`, `umsatzrechner`, `verifizierung`, `freispiele-auszahlen`, `bonusmissbrauch`, `lizenz-pruefen`; входящие из `bonus-ohne-umsatz` и `bonus-und-auszahlung` появятся в день выхода.

### 19.04 · `cashback-auszahlen` · написана
- **Заголовок:** Casino-Cashback auszahlen: Echtgeld oder Bonusgeld?
- **Главный запрос:** cashback casino auszahlen · **кластер:** Bonus und Bedingungen
- **О чём:** кешбэк реальными деньгами или бонусными, как считается (чистый проигрыш), сколько остаётся при разном отыгрыше, как проверить расчёт казино, предупреждение о погоне за проигрышем.
- **Ссылки:** на `bonus-ohne-umsatz`, `bonus-und-auszahlung`, `umsatzrechner`, `mindestauszahlung`; входящие из `bonus-ohne-umsatz` и глоссария.

### 26.04 · `auszahlung-nach-selbstsperre` · написана
- **Заголовок:** Auszahlung nach Selbstsperre: So bekommst du dein Guthaben
- **Главный запрос:** casino selbstsperre guthaben auszahlen · **кластер:** Probleme lösen
- **О чём:** что происходит с балансом после самоблокировки (в казино и через OASIS), как запросить выплату, не снимая блокировку, образец письма в поддержку, бонусы и открытые выплаты. Тон спокойный, с контактами помощи.
- **Ссылки:** на `spielerschutz`, `konto-schliessen`, `konto-gesperrt`, `pending-zeit`; входящие из `spielerschutz`, `konto-schliessen` и `konto-gesperrt`.
- **Без ссылки на рейтинг казино.** В статье о самоблокировке она была бы неуместна. В шапке файла стоит `ohneRangliste: true`, проверочный скрипт следит, чтобы такая ссылка не появилась.

## Май 2027

### 03.05 · `live-casino-gewinne-auszahlen` · написана
- **Заголовок:** Live-Casino-Gewinne auszahlen: Gewichtung, Limits, Prüfung
- **Главный запрос:** live casino gewinne auszahlen · **кластер:** Bonus und Bedingungen
- **О чём:** почему лайв-игры идут в отыгрыш с весом 0–10 %, ставки без риска, которые стоят выигрыша, проверки при крупном выигрыше, обрыв связи за живым столом.
- **Ссылки:** на `bonus-und-auszahlung`, `bonusmissbrauch`, `auszahlungslimits`, `mittelherkunft`, `steuern`; входящие из `bonus-und-auszahlung` и `bonusmissbrauch`.

### 10.05 · `casino-app-auszahlung` · написана
- **Заголовок:** Auszahlung in der Casino-App: Ablauf, Dauer, Sicherheit
- **Главный запрос:** casino app auszahlung · **кластер:** Dauer und Ablauf
- **О чём:** вывод с телефона: приложение, веб-приложение или браузер, загрузка документов камерой, сроки, защита аккаунта, типичные сбои.
- **Ссылки:** на `verifizierung`, `auszahlungsdauer`, `zahlungsmethoden/apple-pay`, `pending-zeit`; входящие из `verifizierung` и `zahlungsmethoden/apple-pay`.

### 17.05 · `neobank-casino-auszahlung`
- **Заголовок:** Casino-Auszahlung auf Revolut, N26 und andere Neobanken
- **Главный запрос:** casino auszahlung revolut · **кластер:** Zahlungsmethoden
- **О чём:** принимают ли необанки поступления от казино, коды операций (MCC 7995), блокировки и что делать. Правила банков меняются: формулировать осторожно, со ссылками на их собственные условия.
- **Ссылки:** на `bank-blockiert-zahlung`, `zahlungsmethoden/ueberweisung`; из `bank-blockiert-zahlung`.

### 24.05 · `krypto-falsche-adresse`
- **Заголовок:** Krypto-Auszahlung an falsche Adresse oder falsches Netzwerk
- **Главный запрос:** krypto falsches netzwerk gesendet · **кластер:** Probleme lösen
- **О чём:** что делать, если перепутаны сеть (ERC-20 или TRC-20) или адрес, когда деньги можно вернуть, а когда нет, как проверять перед выводом.
- **Ссылки:** на `zahlungsmethoden/krypto`, `auszahlung-nicht-angekommen`; из `zahlungsmethoden/krypto`.

### 31.05 · `inaktivitaetsgebuehr`
- **Заголовок:** Inaktivitätsgebühr im Casino: Was sie kostet und wie du sie vermeidest
- **Главный запрос:** casino inaktivitätsgebühr · **кластер:** Limits und Kosten
- **О чём:** через сколько месяцев аккаунт считается неактивным, сколько списывают, как забрать остаток и закрыть аккаунт.
- **Ссылки:** на `gebuehren`, `konto-schliessen`, `casino-agb`; из `gebuehren`.

## Июнь 2027

### 07.06 · `casino-geschlossen-guthaben`
- **Заголовок:** Casino geschlossen: Was passiert mit deinem Guthaben?
- **Главный запрос:** casino geschlossen guthaben · **кластер:** Probleme lösen
- **О чём:** казино уходит с рынка, теряет лицензию или банкротится: сроки вывода, куда жаловаться, как сохранить доказательства.
- **Ссылки:** на `casino-zahlt-nicht-aus`, `lizenz-pruefen`, `konto-gesperrt`.

### 14.06 · `mifinity-auszahlung`
- **Заголовок:** MiFinity im Casino: Auszahlung, Dauer und Gebühren
- **Главный запрос:** mifinity casino auszahlung · **кластер:** Zahlungsmethoden
- **О чём:** кошелёк, который часто встречается у казино с иностранной лицензией: регистрация, проверка, сроки, комиссии за вывод на банк. В обзорной статье про e-wallets MiFinity есть только строкой в таблице.
- **Ссылки:** на `zahlungsmethoden/e-wallets`, `gebuehren`; из `zahlungsmethoden/e-wallets`.

### 21.06 · `konto-gehackt`
- **Заголовок:** Casino-Konto gehackt: Was du sofort tun solltest
- **Главный запрос:** casino konto gehackt · **кластер:** Probleme lösen
- **О чём:** признаки взлома, вывод на чужие реквизиты, блокировка, двухфакторная защита, обращение в поддержку и полицию.
- **Ссылки:** на `auszahlung-fremdes-konto`, `casino-zahlt-nicht-aus`, `verifizierung`, `casino-app-auszahlung`.

### 28.06 · `vip-programm-auszahlung`
- **Заголовок:** VIP-Programme im Casino: Was sie bei Auszahlungen wirklich bringen
- **Главный запрос:** casino vip programm · **кластер:** Limits und Kosten
- **О чём:** что дают VIP-уровни при выводе: лимиты, приоритетная обработка, личный менеджер, отсутствие комиссий; какие условия за этим стоят и в чём ловушки (оборот ради статуса, «персональные» бонусы с отыгрышем). Тему пришлось сузить: как поднять лимит через VIP-уровень или по договорённости, уже объясняет статья `auszahlungslimits`, вторая статья на тот же запрос конкурировала бы с ней. Здесь — сама программа целиком и предупреждение, что гнаться за статусом ради выплат не стоит.
- **Ссылки:** на `auszahlungslimits`, `jackpot-auszahlung`, `cashback-auszahlen`, `spielerschutz`; из `auszahlungslimits`.

## Июль 2027

### 05.07 · `kontoauszug-casino`
- **Заголовок:** Casino-Zahlungen auf dem Kontoauszug: Was Bank und Schufa sehen
- **Главный запрос:** casino kontoauszug schufa · **кластер:** Recht und Steuern
- **О чём:** под каким названием платежи видны в выписке, что видит банк, что попадает в Schufa и что нет (обычные операции по счёту туда не передаются), когда банк задаёт вопросы.
- **Ссылки:** на `bank-blockiert-zahlung`, `mittelherkunft`, `steuern`.

### 12.07 · `finanzamt-casino-gewinne`
- **Заголовок:** Finanzamt oder Bank fragt nach Casino-Geld: Diese Nachweise helfen
- **Главный запрос:** finanzamt casino gewinne nachweis · **кластер:** Recht und Steuern
- **О чём:** какие документы сохранять (история выплат, выписки, скриншоты), как подтвердить, что поступления — это выигрыши. Статья про налоги объясняет правило, эта — практические доказательства.
- **Ссылки:** на `steuern`, `mittelherkunft`, `jackpot-auszahlung`; из `steuern`.

### 19.07 · `prepaid-ohne-auszahlung`
- **Заголовок:** Neosurf, CashtoCode und Co.: Einzahlen ja, aber wie auszahlen?
- **Главный запрос:** neosurf casino auszahlung · **кластер:** Zahlungsmethoden
- **О чём:** предоплаченные ваучеры работают только на пополнение, через что тогда выводить и какие нужны документы.
- **Ссылки:** на `zahlungsmethoden/paysafecard`, `zahlungsmethoden/ueberweisung`; из `zahlungsmethoden/paysafecard`.

### 26.07 · `auszahlung-in-fremdwaehrung`
- **Заголовок:** Auszahlung in Fremdwährung: Wechselkurs und versteckte Gebühren
- **Главный запрос:** casino auszahlung wechselkurs · **кластер:** Limits und Kosten
- **О чём:** счёт в долларах или другой валюте, двойная конвертация, наценка на курс, как этого избежать.
- **Ссылки:** на `gebuehren`, `zahlungsmethoden/kreditkarte`; из `gebuehren`.

## Август 2027

### 02.08 · `mehrere-auszahlungen`
- **Заголовок:** Mehrere Auszahlungen gleichzeitig: Sinnvoll oder Bremse?
- **Главный запрос:** casino mehrere auszahlungen · **кластер:** Dauer und Ablauf
- **О чём:** очередь заявок, дробление крупной суммы, как это сочетается с лимитами и ожиданием (pending).
- **Ссылки:** на `pending-zeit`, `auszahlungslimits`, `auszahlungsdauer`.

### 09.08 · `turniergewinne-auszahlen`
- **Заголовок:** Gewinne aus Slot-Turnieren und Aktionen auszahlen
- **Главный запрос:** slot turnier gewinn auszahlen · **кластер:** Bonus und Bedingungen
- **О чём:** призы турниров приходят деньгами, бонусом или фриспинами, у каждого варианта свои условия вывода.
- **Ссылки:** на `freispiele-auszahlen`, `bonus-und-auszahlung`, `cashback-auszahlen`.

### 16.08 · `auszahlung-oesterreich` (по желанию)
- **Заголовок:** Casino-Auszahlung in Österreich: Methoden, Dauer, Rechtslage
- **Главный запрос:** casino auszahlung österreich · **кластер:** Recht und Steuern
- **О чём:** выход на австрийскую аудиторию: местная правовая ситуация, популярные методы (EPS, Banküberweisung), налоги.
- **Ссылки:** на `steuern`, `zahlungsmethoden`, `spielerschutz`.

### 23.08 · `auszahlung-schweiz` (по желанию)
- **Заголовок:** Casino-Auszahlung in der Schweiz: Was gilt, wie lange es dauert
- **Главный запрос:** casino auszahlung schweiz · **кластер:** Recht und Steuern
- **О чём:** то же для Швейцарии: местный закон об азартных играх (Geldspielgesetz), налоги на выигрыши, TWINT и банковский перевод.
- **Ссылки:** на `steuern`, `zahlungsmethoden`, `spielerschutz`.

Темы для Австрии и Швейцарии расширяют аудиторию на соседние немецкоязычные страны. Если сайт остаётся только для Германии, вместо них можно взять запасные темы ниже.

## Запасные темы
- `auszahlung-feiertage`: выплаты в праздники. Сейчас это частично покрыто в `auszahlung-wochenende`, поэтому только как сезонный материал к Рождеству.
- `chargeback-casino`: возврат платежа через банк и чем он грозит аккаунту.
- `bonus-verzicht`: как отказаться от бонуса, чтобы вывести быстрее.

## Существующие статьи (не дублировать)
auszahlung-dauert-lange, auszahlung-fremdes-konto, auszahlung-nach-selbstsperre, auszahlung-nicht-angekommen, auszahlung-ohne-verifizierung, auszahlung-storniert, auszahlung-wochenende, auszahlungsdauer, auszahlungslimits, auszahlungsquote, auszahlungsrechner, bank-blockiert-zahlung, bonus-ohne-umsatz, bonus-und-auszahlung, bonusmissbrauch, casino-agb, casino-app-auszahlung, casino-zahlt-nicht-aus, cashback-auszahlen, erste-auszahlung, freispiele-auszahlen, gebuehren, jackpot-auszahlung, konto-gesperrt, konto-schliessen, lizenz-pruefen, live-casino-gewinne-auszahlen, maximaler-gewinn-bonus, mindestauszahlung, mittelherkunft, no-deposit-bonus-auszahlen, pending-zeit, serioese-casinos-erkennen, steuern, umsatzrechner, verifizierung, zahlungsmethoden, zahlungsmethoden/apple-pay, zahlungsmethoden/e-wallets, zahlungsmethoden/kreditkarte, zahlungsmethoden/krypto, zahlungsmethoden/paypal, zahlungsmethoden/paysafecard, zahlungsmethoden/trustly, zahlungsmethoden/ueberweisung.
