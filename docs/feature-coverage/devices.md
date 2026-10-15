# Devices, szybkie kafelki i uprawnienia urządzenia

**Stan:** web ma zarządzanie urządzeniami, szybki dashboard Home (`Default`, `Switch`, `Display`), presence, akcję tile i device sharing. Luka względem Mobile to **edycja konfiguracji tile/presence**. Zdarzenia runtime tile i presence odświeżają dane REST; zob. [live-updates.md](live-updates.md).

| Endpoint backendu | Web | Mobile | Rola |
| --- | --- | --- | --- |
| `GET /api/v1/devices` | tak | — | Lista zarządzania na webie |
| `GET /api/v1/devices/icons` | tak | do weryfikacji | Katalog V1 `{ key, labelKey }`; etykiety z lokalnego słownika EN, osobny od ikon Home i widgetów |
| `GET /api/v1/devices/display` | —; używa v2 | tak | Lista kart Mobile |
| `GET /api/v2/devices/display` | tak | — | Paginowana lista kart web, Home/Room, tile, presence, `canAct` |
| `GET /api/v1/devices/{deviceId}` | —; używa v2 | tak | Szczegóły dla konfiguracji Mobile |
| `GET /api/v2/devices/{deviceId}` | tak | — | Szczegóły z efektywnymi uprawnieniami |
| `GET /api/v1/devices/{deviceId}/display` | — | tak | Odświeżenie pojedynczego tile Mobile |
| `POST /api/v1/devices` | tak | tak | Utworzenie |
| `PATCH /api/v1/devices/{deviceId}` | tak, tylko metadane/Room | tak, również tile/presence | Ten sam backendowy kontrakt, różny zakres formularza |
| `DELETE /api/v1/devices/{deviceId}` | tak | tak | Usunięcie |
| `POST /api/v1/devices/{deviceId}/tile/action` | tak | tak | Sterowanie kafelkiem po `canAct` |
| `GET /api/v1/devices/sharings?deviceId=...` | tak | — | Lista nadpisań uprawnień |
| `PUT /api/v1/devices/sharings` | tak | — | Nadanie/zmiana uprawnienia |
| `DELETE /api/v1/devices/sharings/{deviceSharingId}` | tak | — | Cofnięcie nadpisania |

**Referencje backendu:** [Devices endpointy](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Devices/), [Sharing endpointy](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Sharings/), [UpdateDeviceRequest](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Devices/Senswave.Devices.Api/Devices/UpdateDevice/UpdateDeviceRequest.cs), [plan webowego dashboardu](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/web-devices-dashboard-backend-plan.md), [plan zakresu Devices](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-completion-plan.md).

**Referencje klientów:** [web Devices hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-devices.ts), [web szybki dashboard](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/app/%28protected%29/dashboard-client.tsx), [web akcja tile](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-device-tile-action.ts), [web formularz urządzenia](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/devices/device-form-dialog.tsx), [web sharing](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/devices/device-sharing-card.tsx), [Mobile DeviceForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/DeviceForm.tsx), [Mobile DeviceList](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/DeviceList.tsx), [Mobile DeviceListProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/custom/DeviceListProvider.tsx).

V1 zmienia odpowiedź katalogu z `string[]` na obiekty `{ key, labelKey }`, więc wdrożenie backendu wymaga skoordynowania z web i mobile; starsze klienty odrzucą nowy format. Web używa odpowiedzi serwera jako listy wyboru i nie podstawia lokalnych opcji podczas ładowania ani błędu. Waliduje domyślne `bulb-outline` z pobranego katalogu, zachowuje historyczne klucze i dokładny zapisany `key`, a przy błędzie nadal pozwala zmieniać pozostałe metadane i pomija niezmienioną ikonę w PATCH.

## Granica między tile i układem

- Mobile edytuje `type`, `operationId`, `displayableOperationId`, `configuration.unit`, `presenceType` i `presenceOperationId` **dla urządzenia** przez istniejący `PATCH /devices/{id}`. Web je odczytuje i renderuje, ale nie zapisuje.
- Mobilny Home używa [stałego `FlatList` z dwiema kolumnami](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/DeviceList.tsx). Nie znaleziono zapisywanego układu kafelków Home ani endpointu per użytkownik/per ekran. Nie należy opisywać takiej konfiguracji jako istniejącego feature'u Mobile.
- Grid z pozycjami widgetów to osobny [dashboard pojedynczego urządzenia](dashboards.md). Jego obsługa na webie jest na razie wycofana; Home/Room, szybkie kafelki, presence i akcje tile pozostają dostępne.

## Braki i kandydaci na API

1. Jeśli konfiguracja szybkiego sterowania ma być dostępna na webie, rozszerzyć formularz urządzenia o tile i presence, używając istniejącego `PATCH`. Wymaga to walidacji dozwolonych Operation, stanów braku Data Source i RBAC `canManage`.
2. **Device sharing** jest przewagą weba, a nie luką. Uprawnienia `Display`, `Action`, `Manage` są nadpisaniem roli Home; akcja musi nadal być autoryzowana przez backend.
3. Własny, konfigurowalny układ szybkich kart Home na desktopie wymaga osobnej decyzji. Jeśli ma być zapisywany, obecny model tile per Device nie dostarcza pozycji kart; potrzebny byłby nowy model/preferencje i API. Nie jest to wymaganie parytetu Mobile.
