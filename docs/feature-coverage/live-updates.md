# Live Updates (SignalR)

**Stan:** web łączy się z hubem, subskrybuje aktualny Home i odświeża dane REST po zdarzeniach Homes, Data Sources i Devices. Obsługuje również `deviceTileActionUpdate` oraz `devicePresenceUpdate`: waliduje `deviceId`, odświeża listy urządzeń aktywnego Home i szczegóły wskazanego Device. Te zdarzenia runtime nie wymagają `eventId` ani `occurredAtUtc`.

## Kontrakt połączenia

| Operacja hubu | Web | Mobile | Znaczenie |
| --- | --- | --- | --- |
| Połączenie z `/signalr/liveupdates/live` z bearer tokenem | tak | tak | Jeden hub dla zdarzeń Home, Data Source i Device |
| Klient → serwer `Initialize(homeReferenceId)` | tak, po zmianie Home i po ponownym połączeniu | tak, po zmianie Home | Ustawia grupy Home, jego Devices i Data Source; backend sprawdza dostęp |
| Serwer → klient `Initialized` | tak | brak jawnej obsługi | Potwierdza gotową subskrypcję |
| Serwer → klient `FailedToInitialize(reason)` | tak | brak jawnej obsługi | Odmowa dostępu lub błąd inicjalizacji |
| Serwer → klient `Update(updateType, data)` | tak | tak | Zdarzenie właściwe; szczegóły niżej |

To protokół SignalR, **nie endpointy HTTP**. Dane po zdarzeniu należy pobierać z odpowiedniego REST API; wersjonowane eventy służą jako sygnały unieważnienia cache. Web waliduje payload i deduplikuje wersjonowane zdarzenia po `eventId`. `homeAccessRevoked` i starsze zdarzenia runtime nie mają tego identyfikatora.

**Referencje backendu:** [mapowanie hubu](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/LiveUpdate/Senswave.LiveUpdates.Api/LiveUpdatesExtensions.cs), [metoda Initialize](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/LiveUpdate/Senswave.LiveUpdates.Api/Hubs/LiveUpdatesHub.cs), [kontrakt Homes](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Shared/Senswave.Integration/LiveUpdates/HomesLiveUpdatesContractV1.cs), [kontrakt Data Sources](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Shared/Senswave.Integration/LiveUpdates/DataSourcesLiveUpdatesContractV1.cs), [kontrakt Devices](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Shared/Senswave.Integration/LiveUpdates/DevicesLiveUpdatesContractV1.cs), [emisja tile i presence](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/LiveUpdate/Senswave.LiveUpdates.Api/Services/DevicesUpdates/DevicesUpdateService.cs).

**Referencje klientów:** [web: parser eventów](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/lib/live-updates/events.ts), [web: skutki eventów](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/lib/live-updates/event-effects.ts), [web: provider i odświeżanie REST](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/providers/live-updates-provider.tsx), [Mobile: odbiór eventów](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/domain/LiveUpdateProvider.tsx), [Mobile: połączenie SignalR](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/SignalRProvider.tsx).

## Zdarzenia `Update`

| `updateType` | Web | Mobile | Zasób odświeżany na webie / uwaga |
| --- | --- | --- | --- |
| `homesTopologyUpdate` | tak | — | Lista Homes; przy usunięciu bieżącego Home także cofnięcie dostępu |
| `homeMetadataUpdate` | tak | — | Szczegóły bieżącego Home |
| `homeRoomsUpdate` | tak | — | Szczegóły Home z Rooms |
| `homeSharingsUpdate` | tak | — | Sharing i lista Homes |
| `homeSharingInvitationsUpdate` | tak | — | Unieważnienie cache zaproszeń; web nie ma dziś ekranu ich listy |
| `homeDataSourceUpdate` | tak | — | Home i powiązany Data Source |
| `homeAccessRevoked` | tak | — | Usunięcie lokalnego dostępu i wyjście z bieżącego Home |
| `dataSourcesTopologyUpdate` | tak | — | Lista Data Sources; po usunięciu także cache szczegółów |
| `dataSourceMetadataUpdate` | tak | — | Lista i szczegóły Data Source |
| `dataSourceSubscriptionsUpdate` | tak | — | Subscriptions |
| `dataSourceSessionsUpdate` | tak | — | Sessions |
| `dataSourceStateUpdate` | tak | tak | Web odświeża klienta Data Source i bieżący Home; Mobile aktualizuje stan w Home |
| `devicesTopologyUpdate` | tak | — | Lista Devices, Home i subskrypcja hubu po zmianie topologii |
| `deviceMetadataUpdate` | tak | — | Listy i szczegóły Device |
| `deviceOperationsConfigurationUpdate` | tak | — | Operations, Device, Widgets i Dashboards |
| `deviceWidgetsConfigurationUpdate` | tak | — | Widgets i Dashboards |
| `deviceDashboardsConfigurationUpdate` | tak | — | Dashboards i Widgets |
| `devicePermissionsUpdate` | tak | — | Device, sharing, Operations, Widgets i Dashboards |
| `widgetsActionUpdate` | tak | tak | Web odświeża Dashboards; Mobile odświeża szczegóły Device |
| `deviceTileActionUpdate` | tak | tak | Listy Devices aktywnego Home i szczegóły Device; payload zawiera tylko `deviceId` |
| `devicePresenceUpdate` | tak | tak | Listy Devices aktywnego Home i szczegóły Device; payload zawiera tylko `deviceId` |

`—` w kolumnie Mobile znaczy brak jawnej obsługi tego `updateType` w mobilnym providerze, a nie brak samej funkcji lub endpointu REST. Szczegółowe endpointy REST, które web odświeża, są w [Homes](homes.md), [Data Sources](data-sources.md), [Devices](devices.md), [Operations](operations.md), [Widgets](widgets.md) i [Dashboards](dashboards.md).

## Braki i kandydaci na API

1. `homeSharingInvitationsUpdate` unieważnia w webie klucze `/api/v1/homes/invitations`, ale w audytowanym backendzie nie znaleziono takiego endpointu ani webowego widoku listy zaproszeń. Jeśli lista jest wymaganiem produktu, ustalić model zaproszeń i dodać odczyt REST; samo zdarzenie nie dostarcza treści zaproszenia.
2. Obecny kontrakt nie zapewnia odtworzenia pominiętych zdarzeń po przerwie połączenia. Web po `Initialized` odświeża widok bieżącego Home/Devices, a po wznowieniu karty Data Sources. Jeśli potrzebna jest gwarantowana synchronizacja wszystkich otwartych widoków po długiej przerwie, trzeba doprecyzować strategię ponownego pobrania danych lub mechanizm odtwarzania po stronie backendu. To osobne wymaganie, nie brakujące podstawowe API Mobile → Web.

**Plany backendowe:** [Devices Live Updates dla frontendu](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-live-updates-frontend.md), [Homes Live Updates](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/homes-live-updates.md), [Data Sources Live Updates](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/data-sources-live-updates.md). Plany uzupełniają opis implementacji; o aktualnym stanie decyduje kod podlinkowany wyżej.

## Zakres webu po refaktorze #27

Wycofanie edycji mobilnego gridu i dashboardów nie zmienia subskrypcji SignalR ani odświeżania tile/presence z #20. Home/Room i podgląd wartości/akcji widgetów pozostają aktualizowane przez REST po zdarzeniach. Web nie zapisuje pozycji podczas renderowania dashboardu.

Diagnostics odczytuje presence z `/api/v1/devices/{deviceId}/display`. Ten klucz jest odświeżany wraz z v2 details po zdarzeniach urządzenia, a po utracie dostępu/usunięciu cache obu odczytów jest odrzucany. MQTT state korzysta z istniejącego odświeżania Data Sources.
