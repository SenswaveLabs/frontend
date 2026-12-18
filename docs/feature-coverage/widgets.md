# Widgets

**Stan:** web ma tworzenie, listę, włączanie/wyłączanie i usuwanie definicji Widgets. Formularze obsługują typy Mobile `Button`, `Display`, `Switch`, `Radio`, `Slider`, `Color` oraz backendowy `TimeSeriesGraph`. Podgląd runtime i akcje Widgets wycofano wraz z dashboardami/gridami. Pusta lista i uprawnienia pochodzą z kontraktu v2.

| Endpoint backendu | Web | Mobile | Rola |
| --- | --- | --- | --- |
| `GET /api/v1/devices/widgets/display?deviceId=...` | —; używa v2 | tak | Starsza lista, odmienna semantyka pustego wyniku |
| `GET /api/v2/devices/widgets/display?deviceId=...&page=...&pageSize=...` | tak | — | Lista z `items`, `totalCount`, `canAct`, `canManage`, `isOwner` |
| `GET /api/v1/devices/widgets/{widgetId}` | — | tak | Szczegóły Mobile; web korzysta z listy v2 |
| `POST /api/v1/devices/widgets` | tak | tak | Tworzenie konfiguracji |
| `PUT /api/v1/devices/widgets/{widgetId}/state` | tak | tak | Włączenie/wyłączenie |
| `POST /api/v1/devices/widgets/{widgetId}/action` | —; wycofane | tak | Akcja runtime |
| `DELETE /api/v1/devices/widgets/{widgetId}` | tak | tak | Usunięcie |

**Referencje backendu:** [Widgets API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Widgets/Features/), [v2 display](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Devices/Senswave.Devices.Api/Widgets/Features/DisplayWidgetsV2/DisplayWidgetsV2Endpoint.cs), [plan korekt](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-post-implementation-corrections-plan.md).

**Referencje klientów:** [web hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-widgets.ts), [web formularze/lista](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/widgets/widgets-section.tsx), [Mobile WidgetForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/widgets/WidgetForm.tsx), [Mobile WidgetList](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/widgets/WidgetList.tsx), [Mobile typy](https://github.com/SenswaveLabs/Mobile/blob/main/src/types/DeviceTypes.tsx).

## Braki i kandydaci na API

1. **Wspólny brak, nie luka webowa:** backend nie ma aktualizacji konfiguracji Widget. Oba klienty mogą ją zmienić tylko przez usunięcie i utworzenie nowego elementu. `PATCH /devices/widgets/{widgetId}` wymaga decyzji, jak zachować istniejące umiejscowienia w dashboardach i zgodność typu Operation.
2. **Grid i runtime na webie są wstrzymane.** #21 (paginacja wyboru w gridzie) oraz #27 nie wymagają teraz implementacji. Ewentualny powrót podglądu lub historii wykresu wymaga nowej decyzji produktowej.
3. **Real-time:** zmiany definicji Widgets nadal odświeżają listę REST. `widgetsActionUpdate` pozostaje rozpoznawanym kontraktem backendu, ale nie wywołuje odświeżania wycofanego runtime. Szczegóły w [live-updates.md](live-updates.md).
