# Progress calculation

Deterministic and covered by `tests/progress.test.mjs`. Implementation: `tools/lib/progress.mjs`.

## 1. Weights

Complexity weight: S = 1, M = 2, L = 3, XL = 5 (as in Tradia; XL is deliberately more than L+S because XL tasks hide integration risk).

## 2. Status contribution

| Status | Contribution |
| --- | --- |
| `done` | 1 |
| `review` | 0.75 |
| `in-progress` | 0.5 |
| `blocked` | 0 |
| `pending` | 0 |
| `cancelled` | excluded from numerator and denominator |

`done` requires evidence for every acceptance criterion, so progress never counts unverified work as complete. `review` (implemented, not yet verified) earns more than `in-progress` but less than `done`. A blocked task earns nothing until unblocked, so blockers are visible in the figures.

## 3. Formula

For a set of tasks: `percent = round1(100 × Σ(weight × contribution) / Σ weight)`, computed with integer hundredths to avoid floating point drift; `round1` rounds half up to one decimal. An empty set has `percent = null` (shown as «sin tareas»).

## 4. Aggregations

- Task group (`module/group`), module and agent: current-scope tasks only.
- Phase: all tasks of that phase.
- Application: `current` (current-scope phases) and `future` reported separately.
- Ownais overall: all current-scope tasks of all applications. Future phases (Calibración, Android, Web in Picnais) never lower the current figure.
- Agent: tasks owned through a covering prompt or an explicit `owner`.

## 5. Example

Three current tasks: M done (2 × 1), L in progress (3 × 0.5), S pending (1 × 0). Percent = 100 × 3.5 / 6 = 58.3.
