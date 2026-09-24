# Widgets

**Stan:** web ma tworzenie, listę, włączanie/wyłączanie, usuwanie i akcje Widgets. Odtwarza typy Mobile `Button`, `Display`, `Switch`, `Radio`, `Slider`, `Color`; dodatkowo wspiera backendowy `TimeSeriesGraph`. Pusta lista i uprawnienia pochodzą z kontraktu v2.

| Endpoint backendu | Web | Mobile | Rola |
| --- | --- | --- | --- |
| `GET /api/v1/devices/widgets/display?deviceId=...` | —; używa v2 | tak | Starsza lista, odmienna semantyka pustego wyniku |
| `GET /api/v2/devices/widgets/display?deviceId=...&page=...&pageSize=...` | tak | — | Lista z `items`, `totalCount`, `canAct`, `canManage`, `isOwner` |
| `GET /api/v1/devices/widgets/{widgetId}` | — | tak | Szczegóły Mobile; web korzysta z listy v2 |
| `POST /api/v1/devices/widgets` | tak | tak | Tworzenie konfiguracji |
| `PUT /api/v1/devices/widgets/{widgetId}/state` | tak | tak | Włączenie/wyłączenie |
| `POST /api/v1/devices/widgets/{widgetId}/action` | tak | tak | Akcja runtime |
| `DELETE /api/v1/devices/widgets/{widgetId}` | tak | tak | Usunięcie |

**Referencje backendu:** [Widgets API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Widgets/Features/), [v2 display](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Devices/Senswave.Devices.Api/Widgets/Features/DisplayWidgetsV2/DisplayWidgetsV2Endpoint.cs), [plan korekt](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-post-implementation-corrections-plan.md).

**Referencje klientów:** [web hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-widgets.ts), [web formularze/lista](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/widgets/widgets-section.tsx), [web runtime i wykres](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/widgets/runtime/widget-runtime.tsx), [Mobile WidgetForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/widgets/WidgetForm.tsx), [Mobile WidgetList](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/widgets/WidgetList.tsx), [Mobile typy](https://github.com/SenswaveLabs/Mobile/blob/main/src/types/DeviceTypes.tsx).

## Braki i kandydaci na API

1. **Wspólny brak, nie luka webowa:** backend nie ma aktualizacji konfiguracji Widget. Oba klienty mogą ją zmienić tylko przez usunięcie i utworzenie nowego elementu. `PATCH /devices/widgets/{widgetId}` wymaga decyzji, jak zachować istniejące umiejscowienia w dashboardach i zgodność typu Operation.
2. **Grid editor na webie** pobiera pierwszą stronę 100 Widgets przez domyślne `useWidgets(deviceId)`. Endpoint v2 ma limit `pageSize <= 100`; gdy urządzenie ma więcej elementów, nie wszystkie będą dostępne do umieszczenia, mimo że zwykła lista Widgets jest paginowana. UI powinien pobierać kolejne strony albo zapewnić wybór wyszukiwany po serwerze. To luka kliencka, nie brak istniejącego API.
3. **Historia wykresu:** obecny `TimeSeriesGraph` renderuje wartości dostarczone w dashboardzie. Jeśli potrzebny jest dłuższy zakres czasu lub przyrostowe pobieranie próbek, [plan backendu](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-completion-plan.md) wskazuje osobny endpoint historii jako decyzję P2. Nie jest wymagany do obecnego parytetu Mobile.
4. **Real-time:** `widgetsActionUpdate` jest obsługiwany przez web; po evencie źródłem prawdy pozostaje REST. Szczegóły w [live-updates.md](live-updates.md).
