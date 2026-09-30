# Dashboards urządzenia

**Stan:** web udostępnia odczyt dashboardów skonfigurowanych w Mobile oraz wartości i akcje ich `calculatedWidgets`. Widgety układa responsywnie, niezależnie od mobilnych `row`, `column` i spanów. Tworzenie, edycja, usuwanie dashboardów oraz rozmieszczanie widgetów należą do Mobile; brak edytora webowego jest świadomym zakresem produktu (#27).

| Endpoint backendu | Web | Mobile | Rola |
| --- | --- | --- | --- |
| `GET /api/v1/devices/dashboards/display?deviceId=...` | —; używa v2 | tak | Starsza lista |
| `GET /api/v2/devices/dashboards/display?deviceId=...&page=...&pageSize=...` | tak | — | Lista, typed grid, uprawnienia i paginacja |
| `GET /api/v1/devices/dashboards/{dashboardId}` | — | tak | Surowe szczegóły Mobile |
| `GET /api/v1/devices/dashboards/{dashboardId}/display` | — | tak | Obliczone widgety Mobile; web używa danych v2 listy |
| `POST /api/v1/devices/dashboards` | —; zakres Mobile | tak | Nowy dashboard Grid |
| `PATCH /api/v1/devices/dashboards/{dashboardId}` | —; zakres Mobile | tak | Nazwa i ikona |
| `DELETE /api/v1/devices/dashboards/{dashboardId}` | —; zakres Mobile | tak | Usunięcie |
| `PUT /api/v1/devices/dashboards/{dashboardId}/widgets` | —; zakres Mobile | tak | Umieszczenie widgetu z pozycją i rozmiarem |
| `DELETE /api/v1/devices/dashboards/{dashboardId}/widgets/{widgetId}` | —; zakres Mobile | tak | Usunięcie z gridu bez usuwania Widget |

**Referencje backendu:** [Dashboards API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Dashboards/), [v2 display](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Devices/Senswave.Devices.Api/Dashboards/DisplayDashboardsV2/DisplayDashboardsV2Endpoint.cs), [plan pełnego Devices](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-completion-plan.md).

**Referencje klientów:** [web hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-dashboards.ts), [web lista](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/dashboards/dashboard-list.tsx), [web renderer responsywny](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/dashboards/device-dashboard.tsx), [Mobile DashboardForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/dashboards/DashboardForm.tsx), [Mobile GridDashboardView](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/dashboards/Grid/GridDashboardView.tsx), [Mobile DeviceProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/custom/DeviceProvider.tsx).

## Zakres webu i kontrakty

- Web zachowuje podgląd dashboardów i sterowanie widgetami zgodnie z `canAct`, ich stanem enabled i dostępnością połączenia z Data Source. Nie zapisuje układu ani konfiguracji dashboardu, niezależnie od `canManage`.
- Renderowanie bazuje na `calculatedWidgets`, nie na geometrii Mobile. Puste widoki wskazują konfigurację w aplikacji mobilnej. Odczyt nadal waliduje istniejący kontrakt v2, łącznie z zapisanymi pozycjami.
- Wejście do dashboardów jest dostępne bezpośrednio z kart urządzeń Home/Room, także dla użytkowników Display. Devices zachowuje dodatkowy odnośnik. Breadcrumbs pokazują nazwę urządzenia i dashboardu zamiast surowego ID. Lista korzysta ze wspólnego `DataTableFrame` i stanów tabel.
- Dashboard Device jest odrębny od szybkiego przeglądu Home/Room; zmiana nie usuwa webowego Home ani kart urządzeń.
- Zdarzenia SignalR nadal unieważniają cache dashboardów; źródłem wartości pozostaje REST. Zob. [live-updates.md](live-updates.md).
- Paginacja: web żąda 100 dashboardów, a domyślny limit backendowy to 4 na Device. Zmiana limitów wymaga ponownego audytu.
- Konflikty równoczesnego place/remove dotyczą edycji w Mobile i wspólnego API, nie odczytu na webie.
