# Users i profil

**Stan:** web pobiera bieżącego użytkownika i obsługuje akceptację zgód, ale `/settings` jest ekranem zastępczym. Mobile udostępnia profil, motyw i usunięcie konta. Wybór języka w Mobile pokazuje wyłącznie angielski i używa `v1/user/settings` (liczba pojedyncza), choć backend mapuje `v1/users/settings`; nie traktować go jako potwierdzonego, działającego parytetu.

| Endpoint backendu | Web | Mobile | Ocena |
| --- | --- | --- | --- |
| `GET /api/v1/users` | tak | tak | Dane, język, motyw, stan zgód |
| `PATCH /api/v1/users/settings` | — | motyw; język używa błędnej ścieżki | Brak edycji ustawień na webie |
| `DELETE /api/v1/users/account` | — | tak | Brak usunięcia konta na webie |
| `POST /api/v1/users/consents` | tak | tak | Obsługiwane; szczegóły w [legal.md](legal.md) |

**Referencje:** [backend Users API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Users/Senswave.Users.Api/Users), [web `useCurrentUser`](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-user.ts), [web `/settings`](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/app/%28protected%29/settings/page.tsx), [lokalny webowy ThemeToggle](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/packages/components/src/theme/toggle.tsx), [Mobile profil](https://github.com/SenswaveLabs/Mobile/blob/main/src/app/%28app%29/user/profile.tsx), [Mobile UserProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/domain/UserProvider.tsx).

## Braki i decyzje

1. Zastąpić placeholder ustawieniami konta. Obecny webowy motyw jest zapisywany lokalnie w przeglądarce, a nie przez `PATCH /users/settings`. Należy zdecydować, czy motyw ma być synchronizowany między urządzeniami.
2. Dodać usuwanie konta z wyraźnym potwierdzeniem i obsługą błędu; endpoint istnieje.
3. Język ma dziś tylko jedną opcję w Mobile; przed budową webowego wyboru języka ustalić faktycznie wspierane tłumaczenia i naprawić mobilną ścieżkę API.

**Potrzebne nowe API:** brak dla motywu i usunięcia konta. Dla synchronizacji bardziej złożonych preferencji potrzeba najpierw zakresu produktu, nie domyślnego nowego endpointu.
