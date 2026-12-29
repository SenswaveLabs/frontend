# Homes, Rooms i udostępnianie Home

**Stan:** web ma listę, bieżący Home, tworzenie, zmianę metadanych, usuwanie, pokoje oraz udostępnianie kodem. **Zmiana przypisanego Data Source w edycji Home jest nieskuteczna:** formularz wysyła `dataSourceId` w `PATCH /homes/{homeId}`, lecz backendowy mapper ignoruje to pole. Mobile używa osobnych, działających tras przypisania i odpięcia Data Source. Web używa odpowiedzi Home zawierającej Rooms, zamiast wszystkich osobnych odczytów Rooms.

Pełne trasy mają prefiks `/api/v{version}` nadany przez [Startup backendu](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Presentation/Senswave.Presentation.Api/Startup.cs). Rejestracje poniżej znajdują się w [Homes API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Homes/Senswave.Homes.Api/).

| Endpoint | Web | Mobile | Uwagi |
| --- | --- | --- | --- |
| `GET /api/v1/homes` | —; używa v2 | tak | Starsza lista |
| `GET /api/v2/homes` | tak | — | Lista z paginacją; `dataSources` to lista z identyfikatorem i nazwą, web pokazuje pierwszy |
| `GET /api/v1/homes/icons` | tak | do weryfikacji | Katalog V1 `{ key, labelKey }`; etykiety z lokalnego słownika EN, dokładne klucze w zapisach |
| `GET /api/v1/homes/current` | tak | tak | Wybór bieżącego Home |
| `GET /api/v1/homes/{homeId}` | —; używa v2 | tak | Starsze szczegóły; odpowiedź czeka na stan Data Source |
| `GET /api/v2/homes/{homeId}` | tak | do weryfikacji | Szczegóły, Rooms oraz lista `dataSources` (identyfikator i nazwa), bez stanu |
| `GET /api/v1/homes/{homeId}/datasource/state` | tak | do weryfikacji | Stan ogólny `state` i stany z listy `dataSources` w osobnym zapytaniu; web używa stanu ogólnego; odpowiedź może trwać do 25 s, `Empty` oznacza stan nieznany |
| `POST /api/v1/homes` | tak | tak | Nazwa, ikona, lokalizacja, opcjonalny Data Source |
| `PATCH /api/v1/homes/{homeId}` | tak | tak | Metadane; `dataSourceId` jest w DTO, ale mapper go ignoruje |
| `DELETE /api/v1/homes/{homeId}` | tak | tak | Usunięcie właścicielskie |
| `PUT /api/v1/homes/{homeId}/datasource` | — | tak | Przypisanie; web obecnie go nie wywołuje |
| `DELETE /api/v1/homes/{homeId}/datasource` | — | tak | Odpięcie; web obecnie go nie wywołuje |
| `GET /api/v1/homes/{homeId}/rooms/display` | — | tak | Web korzysta z `rooms` w szczegółach Home |
| `GET /api/v1/homes/{homeId}/rooms/{roomId}` | — | tak | Web pracuje na liście w Home |
| `POST /api/v1/homes/{homeId}/rooms` | tak | tak | Utworzenie pokoju |
| `PATCH /api/v1/homes/{homeId}/rooms/{roomId}` | tak | tak | Zmiana pokoju |
| `DELETE /api/v1/homes/{homeId}/rooms/{roomId}` | tak | tak | Usunięcie pokoju |
| `GET /api/v1/homes/sharings?homeId=...` | tak | tak | Członkowie / udostępnienia |
| `POST /api/v1/homes/sharings` | tak | tak | Zaproszenie |
| `PUT /api/v1/homes/sharings` | tak | tak | Dołączenie kodem |
| `DELETE /api/v1/homes/sharings/{sharingId}` | tak | tak | Odebranie dostępu |
| `DELETE /api/v1/homes/sharings/leave/{homeId}` | tak | tak | Opuszczenie Home |

**Referencje backendu:** [Home endpointy](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Homes/Senswave.Homes.Api/Homes/Features/), [Rooms](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Homes/Senswave.Homes.Api/Rooms/), [Sharings](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Homes/Senswave.Homes.Api/Sharings/), [request PATCH Home](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Homes/Senswave.Homes.Api/Homes/Features/UpdateHome/UpdateHomeRequest.cs), [mapper ignorujący DataSourceId](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Homes/Senswave.Homes.Api/Homes/Features/UpdateHome/UpdateHomeExtensions.cs), [PUT przypisania](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Homes/Senswave.Homes.Api/Homes/Features/SetHomeDataSource/SetHomeDataSourceEndpoint.cs), [DELETE odpięcia](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Homes/Senswave.Homes.Api/Homes/Features/DeleteHomeDataSource/DeleteHomeDataSourceEndpoint.cs), [kontrakt aktualizacji Homes](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/homes-live-updates.md).

**Referencje klientów:** [web Homes hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-homes.ts), [web Rooms hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-rooms.ts), [web Home sharing hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-home-sharings.ts), [web formularz Home](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/homes/edit-home-dialog.tsx), [Mobile HomeProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/domain/HomeProvider.tsx), [Mobile przypisanie Data Source](https://github.com/SenswaveLabs/Mobile/blob/main/src/app/%28app%29/home/dataSource/select.tsx), [Mobile Home details i odpięcie Data Source](https://github.com/SenswaveLabs/Mobile/blob/main/src/app/%28app%29/home/details.tsx), [Mobile sharing](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/homeSharing/HomeSharingList.tsx).

V1 zmienia odpowiedź katalogu z `string[]` na obiekty `{ key, labelKey }`, więc wdrożenie backendu wymaga skoordynowania z web i mobile; starsze klienty odrzucą nowy format. Web używa odpowiedzi serwera jako listy wyboru i nie podstawia lokalnych opcji podczas ładowania ani błędu. Zapisy zachowują dokładny `key`; przy niedostępnym katalogu formularz nadal pozwala edytować inne pola i pomija niezmienioną ikonę w PATCH.

## Braki i kandydaci na API

- **Pilna luka funkcjonalna:** webowy formularz zgłasza sukces po `PATCH`, choć backend nie zmienia powiązania Data Source. Przy zmianie wyboru web powinien użyć istniejącego `PUT /homes/{homeId}/datasource` albo `DELETE /homes/{homeId}/datasource`, a potem odświeżyć Home i powiązane dane. Samo dodanie pola do DTO nie wystarczy; alternatywą jest świadoma zmiana backendowego mappera i komendy PATCH wraz z rozróżnieniem „brak pola” od `null`. Nowy endpoint nie jest potrzebny.
- **Pozostały parytet podstawowy:** lista, metadane Home, Rooms i sharing są pokryte.
- **Zaproszenia:** backend publikuje `homeSharingInvitationsUpdate`, a web invaliduje klucze `/api/v1/homes/invitations`, ale w [Homes API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Homes/Senswave.Homes.Api/Sharings/) nie ma endpointu `GET /homes/invitations` ani ekranu listy zaproszeń. Oba klienty używają kodu zaproszenia. Jeśli produkt ma pokazywać skrzynkę aktywnych zaproszeń lub ich historię, potrzebny będzie odczyt API i nowy UI; nie jest to obecnie luka parytetu Mobile.
- **RBAC:** zachować rozróżnienie Owner / Display / Manage w widoczności działań. Event utraty dostępu musi usuwać niedostępny Home z bieżącego widoku; szczegóły w [live-updates.md](live-updates.md).
