# Dashboards urządzenia i Grid

**Stan (2026-10-01):** obsługa dashboardów urządzenia i gridów jest na razie wycofana z webu. Koncepcja z [#27](https://github.com/SenswaveLabs/Next-Frontend/issues/27) pozostaje wstrzymana, a PR-y [#28](https://github.com/SenswaveLabs/Next-Frontend/pull/28) i [#29](https://github.com/SenswaveLabs/Next-Frontend/pull/29) są zachowane jako drafty.

Web nie udostępnia listy/podglądu dashboardów, CRUD, edytora gridu, place/remove ani runtime Widgets. Trasy `/devices/[id]/dashboards` i `/devices/[id]/dashboards/[dashboardId]` są usunięte; stare adresy zwracają standardowy widok 404. Nie wywołuje API dashboardów i nie odświeża ich cache po zdarzeniach live.

Ekran główny Home/Room pozostaje dostępny: kafelki urządzeń, wartości, presence i szybkie akcje tile. Definicje Operations i Widgets nadal można obsługiwać w szczegółach urządzenia. To odrębny zakres od dashboardu jednego Device z pozycjami widgetów.

| Endpoint backendu | Web | Mobile | Rola |
| --- | --- | --- | --- |
| `GET /api/v1/devices/dashboards/display?deviceId=...` | — | tak | Lista Mobile |
| `GET /api/v2/devices/dashboards/display?deviceId=...&page=...&pageSize=...` | —; wycofane | — | Lista, typed grid, uprawnienia i paginacja |
| `GET /api/v1/devices/dashboards/{dashboardId}` | — | tak | Surowe szczegóły Mobile |
| `GET /api/v1/devices/dashboards/{dashboardId}/display` | — | tak | Obliczone widgety Mobile |
| `POST /api/v1/devices/dashboards` | —; wycofane | tak | Nowy dashboard Grid |
| `PATCH /api/v1/devices/dashboards/{dashboardId}` | —; wycofane | tak | Nazwa i ikona |
| `DELETE /api/v1/devices/dashboards/{dashboardId}` | —; wycofane | tak | Usunięcie |
| `PUT /api/v1/devices/dashboards/{dashboardId}/widgets` | —; wycofane | tak | Umieszczenie widgetu z pozycją i rozmiarem |
| `DELETE /api/v1/devices/dashboards/{dashboardId}/widgets/{widgetId}` | —; wycofane | tak | Usunięcie z gridu bez usuwania Widget |

## Dalsze prace

- Powrót obsługi dashboardów/gridów na webie wymaga nowej decyzji produktowej. Poprzedni plan podglądu webowego i diagnostyki nie jest aktywnym zakresem prac.
- #21 (paginacja wyboru widgetów w grid editorze) pozostaje wstrzymane.
- Wycofanie webowego UI nie usuwa zapisanych dashboardów, pozycji, konfiguracji ani kontraktów backendu/Mobile. Nie wymaga migracji danych.

**Referencje:** [Devices i szybkie kafelki](devices.md), [Widgets](widgets.md), [Live Updates](live-updates.md), [backend Dashboards API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Dashboards/), [Mobile DashboardForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/dashboards/DashboardForm.tsx), [Mobile GridDashboardView](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/dashboards/Grid/GridDashboardView.tsx).
