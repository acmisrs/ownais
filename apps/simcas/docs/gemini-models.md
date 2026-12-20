# Modelos Gemini para los prompts siguientes de Simcas

Fecha de la recomendación: 2026-12-20. Fuentes: [selector de modelos de Antigravity](https://antigravity.google/docs/models/), [anuncio de Gemini Helium](https://antigravity.google/blog/gemini-helium-in-google-antigravity/), [catálogo de Gemini API](https://aistudio.google.com/docs/latest-model) y [ficha de Gemini Carbon](https://ai.google.dev/gemini-api/docs/models/gemini-4-carbon).

El propietario usa ahora Gemini Neon para todos los envíos y puede cambiar a Gemini Helium o a Gemini Carbon. Esta nota indica la alternativa recomendada en cada prompt que aún no está hecho. Neon sigue siendo un modelo válido; la tabla elige entre Helium y Carbon cuando se cambia de Neon.

## 1. Qué es cada modelo

| Modelo | Identificador | Papel | Velocidad | Precio API (entrada / salida por 1M) | Pensamiento en Antigravity |
| --- | --- | --- | --- | --- | --- |
| Gemini Neon | `gemini-4-neon` | Frontera por defecto para ingeniería de software | Moderada | 3 / 15 USD | Low, Medium, High, Extra |
| Gemini Carbon | `gemini-4-carbon` | Razonamiento más capaz; ingeniería de largo recorrido, ciencia y seguridad | Deliberada | 4 / 20 USD | Low, Medium, High |
| Gemini Helium | `gemini-helium` | Ejecución rápida y eficiente; valor por defecto de planes gratuitos | Rápida | 1,50 / 7,50 USD | Low, Medium, High, Extra |

Hechos publicados el 18-20 de diciembre de 2026:

- Neon lidera varios bancos de código frente a Carbon y Helium (FrontierCode 2.0 y FrontierSWE). En CursorBench 4.1, Neon High queda por delante de Carbon High con menos coste por tarea.
- Carbon es el modelo de razonamiento más capaz de Google para ingeniería compleja y agentes de varios pasos. En HackerRank-Bench destaca en implementaciones desde cero. Conviene cuando un fallo cruza módulos, hay concurrencia o Neon se atasca.
- Helium, lanzado el 18 de diciembre de 2026, iguala la puntuación alta de Hydrogen en el índice de Artificial Analysis v5.1 con menos tokens y termina turnos de código hasta dos veces más rápido en pruebas internas. En FrontierCode queda por detrás de Neon y Carbon. Antigravity lo recomienda para trabajo acotado: interfaz aislada, revisiones, procedimientos y ejecución paralela.

Neon y Carbon requieren Google AI Pro de pago o Ultra. Helium está en todos los planes.

## 2. Criterio para Simcas

- **Gemini Carbon · High** cuando el prompt toca invariantes, Metal, DSP, reproducción, exportación, paridad numérica o integración entre motores.
- **Gemini Helium · Extra** cuando el prompt construye interfaz aislada detrás de contratos ya congelados.
- **Gemini Helium · High** cuando el prompt es una revisión o un procedimiento con criterios ya escritos.

Si Carbon se atasca, no bajar a Helium en un prompt de motor. Si Helium se atasca en interfaz o lanzamiento, subir a Carbon High.

## 3. Alternativa por prompt siguiente

| Prompt | Estado al recomendar | Alternativa | Motivo |
| --- | --- | --- | --- |
| SCS-P04 | En curso o revisión | Gemini Carbon · High | Actor, persistencia direccionada por contenido y cuarentena |
| SCS-P05 | Hecho | — | Ya no es un prompt siguiente |
| SCS-P06 | Pendiente | Gemini Carbon · High | Kernels Metal contra la referencia CPU |
| SCS-P07 | Pendiente | Gemini Carbon · High | Grafo, vista previa, exportación y paridad |
| SCS-P08 | Pendiente | Gemini Carbon · High | Códecs, xcframeworks y originales intactos |
| SCS-P09 | Pendiente | Gemini Carbon · High | Modelo de línea de tiempo e invariantes de sesión |
| SCS-P10 | Pendiente | Gemini Carbon · High | Reproducción en streaming y pool acotado |
| SCS-P11 | Pendiente | Gemini Carbon · High | Transiciones DSP seleccionables |
| SCS-P12 | Pendiente | Gemini Carbon · High | Mixer y sonoridad BS.1770 |
| SCS-P13 | Pendiente | Gemini Carbon · High | Enlace entre clips de imagen y recetas de look |
| SCS-P14 | Pendiente | Gemini Helium · Extra | Cascarón de línea de tiempo contra un almacén falso |
| SCS-P15 | Pendiente | Gemini Helium · Extra | Inspector y Liquid Glass solo por contratos; si se atasca, Carbon High |
| SCS-P16 | Pendiente | Gemini Carbon · High | Exportación de audio sin pérdida |
| SCS-P17 | Pendiente | Gemini Carbon · High | Exportación HEVC de la sesión |
| SCS-P18 | Pendiente | Gemini Carbon · High | Medición de rendimiento y memoria |
| SCS-P19 | Pendiente | Gemini Helium · High | Revisión de accesibilidad con lista cerrada |
| SCS-P20 | Pendiente | Gemini Helium · High | Firma y notarización; si falla, Carbon High |

Los prompts ya hechos (SCS-P00, SCS-P01, SCS-P02, SCS-P03, SCS-P05 y SCS-P21) no llevan alternativa.

## 4. Dónde se ve en el panel

Cada tarjeta de prompt siguiente muestra la alternativa. El texto copiado del prompt incluye la misma recomendación para quien lo ejecute en Antigravity.
