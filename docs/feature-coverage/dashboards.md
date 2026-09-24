# Dashboards urządzenia

**Stan:** web pokrywa CRUD konfigurowalnych dashboardów Grid oraz dodawanie i usuwanie widgetów z pozycji. Mobile edytuje pozycje dotykowo; web używa pól `row`, `column`, `rowSpan`, `columnSpan` i wymaga usunięcia widgetu przed przeniesieniem. Na wąskim ekranie web wyświetla widgety w kolejności liniowej, zamiast zachowywać geometryczny układ gridu.

| Endpoint backendu | Web | Mobile | Rola |
| --- | --- | --- | --- |
| `GET /api/v1/devices/dashboards/display?deviceId=...` | —; używa v2 | tak | Starsza lista |
| `GET /api/v2/devices/dashboards/display?deviceId=...&page=...&pageSize=...` | tak | — | Lista, typed grid, uprawnienia i paginacja |
| `GET /api/v1/devices/dashboards/{dashboardId}` | — | tak | Surowe szczegóły Mobile |
| `GET /api/v1/devices/dashboards/{dashboardId}/display` | — | tak | Obliczone widgety Mobile; web używa danych v2 listy |
| `POST /api/v1/devices/dashboards` | tak | tak | Nowy dashboard Grid |
| `PATCH /api/v1/devices/dashboards/{dashboardId}` | tak | tak | Nazwa i ikona |
| `DELETE /api/v1/devices/dashboards/{dashboardId}` | tak | tak | Usunięcie |
| `PUT /api/v1/devices/dashboards/{dashboardId}/widgets` | tak | tak | Umieszczenie widgetu z pozycją i rozmiarem |
| `DELETE /api/v1/devices/dashboards/{dashboardId}/widgets/{widgetId}` | tak | tak | Usunięcie z gridu bez usuwania Widget |

**Referencje backendu:** [Dashboards API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Dashboards/), [v2 display](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Devices/Senswave.Devices.Api/Dashboards/DisplayDashboardsV2/DisplayDashboardsV2Endpoint.cs), [plan pełnego Devices](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-completion-plan.md).

**Referencje klientów:** [web hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-dashboards.ts), [web lista](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/dashboards/dashboard-list.tsx), [web grid editor](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/dashboards/grid-editor.tsx), [web renderer responsywny](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/dashboards/grid-dashboard.tsx), [Mobile DashboardForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/dashboards/DashboardForm.tsx), [Mobile GridDashboardView](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/dashboards/Grid/GridDashboardView.tsx), [Mobile DeviceProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/custom/DeviceProvider.tsx).

## Braki i kandydaci na API

- **Funkcjonalny parytet Grid jest obecny.** Różnica dotyczy przede wszystkim ergonomii: podglądu zajętych pól podczas edycji, przenoszenia i zmiany rozmiaru. Można poprawić webowy edytor bez zmiany obecnych endpointów przez sekwencję remove/place z obsługą konfliktu i odświeżenia.
- **Wspólny model nie jest układem Home.** Dashboard należy do jednego Device i jest konfigurowany przez jego właściciela/managera. Nie kopiować go automatycznie jako modelu szybkich kart Home; zob. [devices.md](devices.md).
- **Współbieżna edycja:** [backendowy plan korekt](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-post-implementation-corrections-plan.md) wskazuje wersjonowanie/konflikt `409` dla równoczesnego place/remove. To kandydat na rozszerzenie kontraktu, jeśli zostanie potwierdzony jako brak w bieżącej implementacji, a nie warunek wstępny samego renderowania webowego.
- **Paginacja:** web żąda 100 dashboardów, ale [domyślny limit backendowy](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Devices/Senswave.Devices.Domain/Devices/Options/LimitsOptions.cs) to 4 na Device. Obecny limit listy nie jest praktyczną luką przy tym kontrakcie; zmiana limitów wymaga ponownego audytu.
