# Automations

**Stan:** backend udostępnia pełny zestaw v1 dla Automation, Conditions i Results. Web nie ma hooków ani ekranów modułu. Mobile ma implementację listy, formularzy, włączania, warunków i rezultatów, ale na ekranie głównym `AutomationList` oraz przełącznik sekcji są zakomentowane. Z tego powodu mówimy o **istniejącym kodzie Mobile z ograniczonym wejściem w UI**, a nie w pełni dostępnym przepływie użytkownika.

| Endpoint backendu | Web | Mobile | Funkcja |
| --- | --- | --- | --- |
| `GET /api/v1/automations/display?homeId=...` | — | tak w providerze | Lista Home |
| `GET /api/v1/automations/{automationId}` | — | tak | Szczegóły |
| `POST /api/v1/automations` | — | tak | Utworzenie |
| `PATCH /api/v1/automations/{automationId}` | — | tak | Metadane i konfiguracja |
| `PUT /api/v1/automations/{automationId}/state` | — | tak | Włączenie/wyłączenie |
| `DELETE /api/v1/automations/{automationId}` | — | tak | Usunięcie |
| `PUT /api/v1/automations/conditions/{automationId}` | — | tak | Dodanie warunku |
| `DELETE /api/v1/automations/conditions/{conditionId}` | — | — | Mobile usuwa warunek tylko z lokalnego stanu formularza; nie znaleziono wywołania API |
| `PUT /api/v1/automations/results/{automationId}` | — | tak | Dodanie rezultatu/akcji |
| `DELETE /api/v1/automations/results/{resultId}` | — | — | Mobile usuwa rezultat tylko z lokalnego stanu formularza; nie znaleziono wywołania API |

**Referencje backendu:** [Automations API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Automations/Senswave.Automations.Api/Features/), [typy warunków](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Automations/Senswave.Automations.Domain/Enums/AutomationConditionType.cs), [serwis akcji](https://github.com/SenswaveLabs/Next-Backend/blob/dev/src/Modules/Automations/Senswave.Automations.Application/Services/AutomationActionService.cs).

**Referencje klientów:** [web app routes](https://github.com/SenswaveLabs/Next-Frontend/tree/dev/apps/web/app/%28protected%29/), [Mobile AutomationListProvider](https://github.com/SenswaveLabs/Mobile/blob/main/src/contexts/custom/AutomationListProvider.tsx), [Mobile AutomationForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/automations/AutomationForm.tsx), [Mobile ekrany](https://github.com/SenswaveLabs/Mobile/tree/main/src/app/%28app%29/automation/), [Mobile index z wyłączonym wejściem](https://github.com/SenswaveLabs/Mobile/blob/main/src/app/%28app%29/index.tsx).

## Braki i kandydaci na API

1. Zdecydować, czy Automations mają być dostępne w produkcie webowym. Jeśli tak, potrzebne są kompletne widoki listy, tworzenia, szczegółów, stanu, warunków i rezultatów z RBAC oraz stanami loading/error/empty. Istniejące endpointy v1 wystarczają jako punkt startowy.
2. Przed projektowaniem UI potwierdzić aktualną semantykę backendu, limity oraz działania po usunięciu Operation/Device. Nie kopiować bez sprawdzenia ukrytego przepływu Mobile.
3. **Nowe API nie jest potwierdzoną koniecznością.** Jeżeli lista v1 nie spełni wymagań webowej paginacji, filtrowania lub efektywnych uprawnień, rozważyć addytywny v2 odczyt. To kandydat zależny od projektu UX i zmierzonego zakresu danych.
