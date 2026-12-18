# Pokrycie funkcji Mobile → Web

Stan analizy: **2026-09-24**. Zakres: `apps/web` w Next-Frontend, aktualny kod Next-Backend i Mobile. To audyt statyczny wywołań API oraz dostępnych ekranów, bez testów z uruchomionym API. `Pokryte` oznacza istniejący przepływ w UI i wywołanie API, nie gwarancję poprawnego działania produkcyjnego.

Aktualizacja zakresu **2026-10-01**: dashboardy urządzenia, gridy i runtime Widgets wycofano z webu na czas wstrzymania #27. Home/Room, kafelki, presence i szybkie akcje tile pozostają dostępne.

| Moduł / obszar | Dokument | Główna luka webowa |
| --- | --- | --- |
| Auth | [auth.md](auth.md) | Reset hasła, ponowne potwierdzenie, Google |
| Users | [users.md](users.md) | Ustawienia konta i usunięcie konta |
| Legal | [legal.md](legal.md) | Stały dostęp do dokumentów po zaakceptowaniu |
| Homes, Rooms, sharing | [homes.md](homes.md) | Zmiana Data Source w formularzu Home nie działa; opcjonalny widok zaproszeń |
| Data Sources | [data-sources.md](data-sources.md) | Brak istotnej luki względem Mobile |
| Devices, tile, presence, device sharing | [devices.md](devices.md) | Edycja tile i presence |
| Operations | [operations.md](operations.md) | Brak istotnej luki względem Mobile |
| Widgets | [widgets.md](widgets.md) | Edycja definicji; runtime wycofany wraz z dashboardami |
| Dashboards | [dashboards.md](dashboards.md) | Obsługa webowa wycofana; koncepcja wstrzymana (#27) |
| Automations | [automations.md](automations.md) | Cały moduł webowy |
| Live Updates | [live-updates.md](live-updates.md) | Brak istotnej luki względem Mobile; synchronizacja po dłuższej przerwie wymaga osobnej decyzji |

## Jak czytać tabele

- **Web** i **Mobile** opisują faktyczne użycie endpointu w kodzie klienta; `—` oznacza brak znalezionego wywołania.
- `v1/v2` przy tej samej ścieżce oznacza dwa osobne kontrakty. `v1` nie jest automatycznie błędem, gdy nowsza wersja nie istnieje.
- `Kandydat na API` to potrzeba **warunkowa**. Nie należy budować endpointu tylko dlatego, że stary plan wspomina feature.
- Ścieżki źródłowe są liczone od korzenia właściwego repozytorium: [Next-Frontend](https://github.com/SenswaveLabs/Next-Frontend/tree/dev), [Next-Backend](https://github.com/SenswaveLabs/Next-Backend/tree/dev), [Mobile](https://github.com/SenswaveLabs/Mobile/tree/main). Linki GitHub prowadzą do tych ścieżek na bieżących gałęziach `dev` lub `main`, bez przypinania commitów i bez założeń o układzie katalogów na komputerze czytelnika.

## Źródła planów backendowych

[Macierz Devices z 18 sierpnia](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-api-frontend-coverage.md), [plan pełnego Devices](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-completion-plan.md), [korekty po audycie](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-post-implementation-corrections-plan.md), [plan lekkiego dashboardu webowego](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/web-devices-dashboard-backend-plan.md), [wymagania Devices Live Updates](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-live-updates-frontend.md), [Homes Live Updates](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/homes-live-updates.md), [Data Sources Live Updates](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/data-sources-live-updates.md).

Plany opisują stan w chwili ich powstania. Macierz z 18 sierpnia jest starsza od implementacji webowej Widgets i device sharing oraz późniejszego wycofania dashboardów/gridów z webu. O bieżącym pokryciu decydują źródła trzech aplikacji podlinkowane w plikach modułów.
