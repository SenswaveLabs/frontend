# Operations

**Stan:** web pokrywa operacje używane przez Mobile: tworzenie, listę, szczegóły i usuwanie. Obsługuje typy `Boolean`, `Number`, `Integer`, `Text`, `HexColor`, `Options`, konfigurację topicu, parsowania JSON i wartości. Nie ma backendowego `PATCH/PUT Operation`, więc edycja istniejącej definicji nie jest luką wyłącznie webową.

| Endpoint backendu | Web | Mobile | Uwagi |
| --- | --- | --- | --- |
| `GET /api/v1/devices/operations/display?deviceId=...` | tak | tak | Lista; web używa paginacji |
| `GET /api/v1/devices/operations/{operationId}` | tak | tak | Szczegóły |
| `POST /api/v1/devices/operations` | tak | tak | Utworzenie typu i konfiguracji |
| `DELETE /api/v1/devices/operations/{operationId}` | tak | tak | Usunięcie, możliwe skutki dla Widgets/Dashboards/Automations |

**Referencje backendu:** [Operations API](https://github.com/SenswaveLabs/Next-Backend/tree/dev/src/Modules/Devices/Senswave.Devices.Api/Operations/), [plan kompletności Devices](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-completion-plan.md), [korekty atomowości i invalidacji](https://github.com/SenswaveLabs/Next-Backend/blob/dev/docs/devices-feature-post-implementation-corrections-plan.md).

**Referencje klientów:** [web hooks](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/hooks/api/use-operations.ts), [web formularz](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/components/operations/operation-form.tsx), [web schemat typów](https://github.com/SenswaveLabs/Next-Frontend/blob/dev/apps/web/lib/schemas/operations.ts), [Mobile OperationForm](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/operation/OperationForm.tsx), [Mobile lista](https://github.com/SenswaveLabs/Mobile/blob/main/src/components/device/operation/OperationList.tsx), [Mobile szczegóły](https://github.com/SenswaveLabs/Mobile/blob/main/src/app/%28app%29/device/operation/details.tsx).

## Braki i kandydaci na API

- **Parytet:** brak istotnej luki webowej. Obecny web stosuje v1, bo dla Operations nie ma v2.
- **Edycja bez usuwania:** jeżeli użytkownik ma móc zmienić topic/typ/konfigurację istniejącej Operation bez utraty powiązań, potrzebny będzie nowy endpoint, model zgodności i reguły migracji Widgets oraz Automation. Backendowy plan oznacza to jako decyzję produktową P2; Mobile także nie ma pełnego update.
- **Integralność:** backendowy plan korekt opisuje wyścigi limitów i kompensację subskrypcji Data Source. To ryzyko backendowe, a nie brak formularza webowego. Status trzeba potwierdzić testami przed uznaniem przepływu za bezpieczny end-to-end.

## Prezentacja webowa po #27

Jedyna lista Operations pozostaje w Overview urządzenia, z tworzeniem/usuwaniem za `canManage`. Pokazuje również MQTT topic i mapping JSON/plain. Szczegóły pochodzą z istniejącego GET dla pięciu widocznych wierszy i są współdzielone przez SWR z dialogiem szczegółów. Diagnostics pokazuje statusy i odnośnik do tej konfiguracji; nie powiela listy ani formularzy.
