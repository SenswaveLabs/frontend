# Data Sources / MQTT

**Stan:** web pokrywa mobilne zarządzanie brokerem, subskrypcjami i klientem MQTT. Dodatkowo udostępnia sesje oraz logi sesji. Nie stwierdzono braku backendowego endpointu potrzebnego do obecnego zakresu weba.

| Endpoint backendu | Web | Mobile | Funkcja |
| --- | --- | --- | --- |
| `GET /api/v1/datasources/brokers` | —; używa v2 | tak | Starsza lista |
| `GET /api/v2/datasources/brokers` | tak | — | Paginowana lista |
| `POST /api/v1/datasources/brokers` | tak | tak | Utworzenie Data Source |
| `GET /api/v1/datasources/brokers/{brokerId}` | tak | tak | Szczegóły |
| `PATCH /api/v1/datasources/brokers/{brokerId}` | tak | tak | Zmiana połączenia |
| `DELETE /api/v1/datasources/brokers/{brokerId}` | tak | tak | Usunięcie |
| `GET /api/v1/datasources/brokers/{brokerId}/subscriptions` | —; używa v2 | tak | Starsza lista topiców |
| `GET /api/v2/datasources/brokers/{brokerId}/subscriptions` | tak | — | Lista dla weba |
| `POST /api/v1/datasources/brokers/{brokerId}/subscriptions` | tak | tak | Dodanie topicu |
| `DELETE /api/v1/datasources/brokers/{brokerId}/subscriptions/{subscriptionId}` | tak | tak | Usunięcie topicu |
| `GET /api/v1/datasources/brokers/{brokerId}/clients` | tak | tak | Stan klienta MQTT |
| `POST /api/v1/datasources/brokers/{brokerId}/clients` | tak | tak | Start klienta |
| `PATCH /api/v1/datasources/brokers/{brokerId}/clients/restart` | tak | tak | Restart |
| `DELETE /api/v1/datasources/brokers/{brokerId}/clients` | tak | tak | Stop |
| `GET /api/v1/datasources/brokers/{brokerId}/sessions` | tak | — | Historia sesji |
| `GET /api/v1/datasources/brokers/{brokerId}/sessions/{sessionId}` | tak | — | Szczegóły z logami sesji |

**Referencje backendu:** [Brokers i subscriptions](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/DataSource/Senswave.DataSources.Api/Brokers/Brokers/), [Clients](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/DataSource/Senswave.DataSources.Api/Brokers/Clients/), [Sessions](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/DataSource/Senswave.DataSources.Api/Brokers/Sessions/), [plan Live Updates](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/data-sources-live-updates.md).

**Referencje klientów:** [web Data Sources hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-data-sources.ts), [web sesje](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/data-sources/sessions-table.tsx), [web logi sesji](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/data-sources/session-logs-dialog.tsx), [Mobile Data Source list](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/dataSource/DataSourceList.tsx), [Mobile broker client](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/dataSource/brokers/BrokerClient.tsx), [Mobile subscriptions](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/dataSource/subscriptions/BrokerSubscriptions.tsx).

## Braki i kandydaci na API

- **Parytet Mobile:** pokryty. Brak sesji w Mobile nie jest brakiem weba.
- **Aktualność danych:** web używa invalidacji `dataSourceStateUpdate` i `dataSourceSessionsUpdate` oraz ponownego odczytu REST po reconnect. Nowe wpisy logów wewnątrz trwającej sesji nie generują eventu według [kontraktu backendowego](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/data-sources-live-updates.md); pełny live-tail logów wymagałby osobnego eventu lub mechanizmu strumieniowania. Obecny widok szczegółów sesji może być odświeżany ręcznie.
- **Sekrety:** UI nie powinien traktować payloadów SignalR jako źródła danych połączenia; są wyłącznie sygnałem invalidacji.
