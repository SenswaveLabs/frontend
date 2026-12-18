# Legal i zgody

**Stan:** oba klienty pobierają wersjonowane Terms oraz Privacy Policy i wysyłają zgody. Web pokazuje dokumenty w modalu wymuszającym akceptację, lecz nie ma stałych stron do późniejszego odczytu dokumentów; Mobile ma osobne ekrany profilu.

| Endpoint backendu | Web | Mobile | Cel |
| --- | --- | --- | --- |
| `GET /api/v1/legal/terms` | tak | tak | Aktualne warunki |
| `GET /api/v1/legal/privacy` | tak | tak | Aktualna polityka prywatności |
| `POST /api/v1/users/consents` | tak | tak | Potwierdzenie wymaganych zgód |

**Referencje:** [backend Legal API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Users/Senswave.Users.Api/Legal), [backend endpoint zgód](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Users/Senswave.Users.Api/Users/CreateConsents/CreateConsentsEndpoint.cs), [web Legal hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-legal.ts), [web modal zgód](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/consents/consents-modal.tsx), [Mobile LegalProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/domain/LegalProvider.tsx), [Mobile Terms](https://github.com/SenswaveLabs/Mobile/blob/main/src/app/%28app%29/user/terms.tsx).

## Braki i API

Udostępnić trwałe linki do obu dokumentów na webie, także po akceptacji. Można użyć aktualnych endpointów i istniejącego renderera Markdown. Jeśli wymagane jest pokazanie historii **wcześniejszych** wersji, obecne GET-y aktualnych dokumentów nie dowodzą takiej możliwości; to warunkowy kandydat na nowe API po ustaleniu wymogu prawnego/produktowego.
