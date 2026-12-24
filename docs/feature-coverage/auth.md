# Auth

**Stan:** podstawowa rejestracja, sesja i odzyskiwanie hasła są na webie. Brak ponownego wysłania potwierdzenia oraz Google OAuth. Backend ma już potrzebne kontrakty; nowe endpointy nie są wymagane do parytetu z Mobile.

Backend rejestruje v1 Identity API przez [`MapIdentityApi<User>()`](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Users/Senswave.Users.Api/UsersModuleExtensions.cs) pod `/api/v1/auth`; dodatkowe v2 i Google są w [katalogu Auth](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Users/Senswave.Users.Api/Auth). Wiersze v1 Identity dotyczą standardowych tras mapowanych przez framework, dlatego nie mają osobnych plików endpointów w repo.

| Endpoint backendu | Web | Mobile | Cel / uwaga |
| --- | --- | --- | --- |
| `POST /api/v1/auth/register` | —; używa v2 | tak | Starsza rejestracja |
| `POST /api/v2/auth/register` | tak | — | Rejestracja webowa |
| `POST /api/v1/auth/login` | tak | tak | E-mail i hasło |
| `POST /api/v1/auth/refresh` | tak | tak | Odświeżanie sesji |
| `GET /api/v1/auth/confirmEmail` | —; używa v2 | tak | Starsze potwierdzenie |
| `GET /api/v2/auth/confirmEmail` | tak | — | Potwierdzenie z linku e-mail |
| `POST /api/v1/auth/resendConfirmationEmail` | — | tak | Ponowne wysłanie wiadomości |
| `POST /api/v1/auth/forgotPassword` | tak | tak | Prośba o reset |
| `POST /api/v1/auth/resetPassword` | tak | tak | Ustawienie nowego hasła |
| `POST /api/v1/auth/login/google` | — | tak | Google OAuth Mobile |
| `POST /api/v2/auth/login/google` | — | — | Nowszy kontrakt Google, kandydat dla weba |
| `/api/v1/auth/manage/info`, `/api/v1/auth/manage/2fa` | — | — | Standardowe trasy `MapIdentityApi`; poza obecnym UI obu klientów |

**Referencje:** [webowe hooki Auth](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-auth.ts), [refresh w API client](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/lib/api/api-client.ts), [wyłączony przycisk Google](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/sign-in/sign-in-form.tsx), [Mobile SessionProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/SessionProvider.tsx), [Mobile LoginForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/auth/LoginForm.tsx), [backend v2 Google](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Users/Senswave.Users.Api/Auth/GoogleV2/GoogleJwtAuthEndpoint.cs).

## Braki i decyzje

1. Odzyskiwanie hasła jest gotowe: `/forgot-password` wysyła prośbę, a link z e-maila otwiera `/reset-password#email=…&code=…`. Dane są we fragmencie adresu, więc nie trafiają do logów serwera. Link działa raz i wygasa po 5 minutach.
2. Pokazać `resendConfirmationEmail` po odmowie logowania dla niepotwierdzonego konta i w widoku potwierdzenia, z ograniczeniem ponawiania. Mobile ma tę ścieżkę.
3. Jeśli Google ma być wspierane na webie, uruchomić przepływ z istniejącym v2 endpointem po zweryfikowaniu kontraktu tokenu i konfiguracji OAuth. Sam widoczny, wyłączony przycisk nie jest pokryciem.
4. `manage/info` i `manage/2fa` nie są lukami względem Mobile; wymagają osobnej decyzji o funkcjach konta.

**Potrzebne nowe API:** brak dla wymienionych luk. Web powinien używać istniejących tras. Ewentualna zmiana sposobu logowania Google jest decyzją kontraktową, nie potwierdzonym brakiem endpointu.
