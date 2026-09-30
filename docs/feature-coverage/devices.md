# Devices, szybkie kafelki i uprawnienia urządzenia

**Stan:** web ma zarządzanie urządzeniami, szybki dashboard Home (`Default`, `Switch`, `Display`), presence, akcję tile i device sharing. **Konfiguracja tile/presence należy do Mobile**; web wykorzystuje ją do odczytu wartości, statusu i szybkich akcji, bez formularzy konfiguracji. Zdarzenia runtime tile i presence odświeżają dane REST; zob. [live-updates.md](live-updates.md).

| Endpoint backendu | Web | Mobile | Rola |
| --- | --- | --- | --- |
| `GET /api/v1/devices` | tak | — | Lista zarządzania na webie |
| `GET /api/v1/devices/display` | —; używa v2 | tak | Lista kart Mobile |
| `GET /api/v2/devices/display` | tak | — | Paginowana lista kart web, Home/Room, tile, presence, `canAct` |
| `GET /api/v1/devices/{deviceId}` | —; używa v2 | tak | Szczegóły dla konfiguracji Mobile |
| `GET /api/v2/devices/{deviceId}` | tak | — | Szczegóły z efektywnymi uprawnieniami |
| `GET /api/v1/devices/{deviceId}/display` | tak, presence w Diagnostics | tak | Odświeżenie pojedynczego tile Mobile |
| `POST /api/v1/devices` | tak | tak | Utworzenie |
| `PATCH /api/v1/devices/{deviceId}` | tak, tylko metadane/Room | tak, również tile/presence | Ten sam backendowy kontrakt, różny zakres formularza |
| `DELETE /api/v1/devices/{deviceId}` | tak | tak | Usunięcie |
| `POST /api/v1/devices/{deviceId}/tile/action` | tak | tak | Sterowanie kafelkiem po `canAct` |
| `GET /api/v1/devices/sharings?deviceId=...` | tak | — | Lista nadpisań uprawnień |
| `PUT /api/v1/devices/sharings` | tak | — | Nadanie/zmiana uprawnienia |
| `DELETE /api/v1/devices/sharings/{deviceSharingId}` | tak | — | Cofnięcie nadpisania |

**Referencje backendu:** [Devices endpointy](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Devices/), [Sharing endpointy](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Sharings/), [UpdateDeviceRequest](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Devices/Senswave.Devices.Api/Devices/UpdateDevice/UpdateDeviceRequest.cs), [plan webowego dashboardu](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/web-devices-dashboard-backend-plan.md), [plan zakresu Devices](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-completion-plan.md).

**Referencje klientów:** [web Devices hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-devices.ts), [web szybki dashboard](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/app/%28protected%29/dashboard-client.tsx), [web akcja tile](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-device-tile-action.ts), [web formularz urządzenia](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/devices/device-form-dialog.tsx), [web sharing](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/devices/device-sharing-card.tsx), [Mobile DeviceForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/DeviceForm.tsx), [Mobile DeviceList](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/DeviceList.tsx), [Mobile DeviceListProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/custom/DeviceListProvider.tsx).

## Granica między tile i układem

- Mobile edytuje `type`, `operationId`, `displayableOperationId`, `configuration.unit`, `presenceType` i `presenceOperationId` **dla urządzenia** przez istniejący `PATCH /devices/{id}`. Web je odczytuje i renderuje, ale nie zapisuje.
- Mobilny Home używa [stałego `FlatList` z dwiema kolumnami](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/DeviceList.tsx). Nie znaleziono zapisywanego układu kafelków Home ani endpointu per użytkownik/per ekran. Nie należy opisywać takiej konfiguracji jako istniejącego feature'u Mobile.
- Grid z pozycjami widgetów to osobny [dashboard pojedynczego urządzenia](dashboards.md), konfigurowany w Mobile i odczytywany na webie bez odtwarzania mobilnej geometrii.

## Braki i kandydaci na API

1. Web nie edytuje konfiguracji tile/presence (zakres produktu #27). Presence oznacza dostępność urządzenia: `true` = Online, `false` = Offline, brak wartości = Unknown; `lastSeenAtUtc` pokazujemy tylko, gdy dostarczy je API. Switch nadal wymaga uprawnienia `canAct`, podłączonego Data Source i presence Online. Sama konfiguracja wyglądu kafelka nie zastępuje tej informacji operacyjnej.
2. **Device sharing** jest przewagą weba, a nie luką. Uprawnienia `Display`, `Action`, `Manage` są nadpisaniem roli Home; akcja musi nadal być autoryzowana przez backend.
3. Własny, konfigurowalny układ szybkich kart Home na desktopie wymaga osobnej decyzji. Jeśli ma być zapisywany, obecny model tile per Device nie dostarcza pozycji kart; potrzebny byłby nowy model/preferencje i API. Nie jest to wymaganie parytetu Mobile.

## Diagnostics (#27, etap 2)

Zakładka `Diagnostics` w szczegółach Device (`?tab=diagnostics`) oddziela presence urządzenia od połączenia Senswave z brokerem MQTT jego Home. Presence pochodzi z istniejącego v1 display, uprawnienia Device z v2 details; brak danych/błąd to Unknown, a last seen wyświetla się tylko, gdy zwróci go API.

Widok używa `useHome`, `useDataSource` i `useDataSourceClientState`. Brak Data Source lub dostęp 403 nie blokuje odczytu Device ani Operations; UI nie przypisuje automatycznie przyczyny problemu. Odnośniki prowadzą do istniejących ustawień Data Source, Subscriptions i Sessions/logs. Live Updates inicjalizuje Home urządzenia po wejściu w Diagnostics i odświeża REST presence po tile/presence/metadata/permissions; rewalidacja działa też przy focus/reconnect.

Zgodnie z korektą zakresu użytkownika, Diagnostics pozostaje tylko do odczytu statusów i odnośników. Jedyna paginowana tabela Operations w Overview (5 na stronę) pokazuje temat, typ i mapping payloadu. Obecny endpoint listy dostarcza tylko id/name/type, dlatego szczegóły są pobierane równolegle dla maksymalnie pięciu widocznych wierszy; SWR współdzieli je z istniejącym dialogiem szczegółów. Dotychczasowe tworzenie/usuwanie Operations pozostaje w Overview za `canManage`; Diagnostics prowadzi do tej konfiguracji odnośnikiem, bez duplikowania tabeli. Nie dodano nowych endpointów, historii wartości, surowych live MQTT ani testera payloadu.
