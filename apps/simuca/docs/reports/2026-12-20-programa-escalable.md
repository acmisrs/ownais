# Programa escalable para más integraciones

Informe de planificación. Define cómo debe crecer el programa después de unir Picnais y Simuca, para que una tercera o cuarta capacidad no obligue a reescribir el anfitrión.

## Objetivo

Dejar una arquitectura de programa en la que cada integración nueva sea un módulo con manifiesto, no un fork de la aplicación.

## Alcance

Incluye el modelo de anfitrión, el registro de capacidades, las reglas de documento y el orden de trabajo futuro.

No incluye implementar el anfitrión ahora, ni inventar todavía la tercera capacidad.

## Fases y tareas propuestas

### 1. Anfitrión

El anfitrión posee `NSApplication`, ventanas, menú principal, ciclo de vida, sandbox y la cola de exportación. No conoce matrices de cámara ni DSP de audio.

### 2. Capacidad

Cada capacidad declara:

```text
id
nombre visible
UTType y extensiones de documento
fábrica de documento
fábrica de ventana o espacio de trabajo
entradas de menú
motor
```

Picnais sería la capacidad `photo`. Simuca sería la capacidad `session`. Una integración posterior añade otro `id`.

### 3. Servicios compartidos

Solo estos servicios pueden vivir en el anfitrión:

- acceso a archivos y bookmarks
- registro de documentos abiertos
- enrutado de undo hacia el documento activo
- materiales y accesibilidad
- diagnóstico local sin datos de usuario
- preferencias del programa

### 4. Límites

- Un motor no importa el motor de otra capacidad.
- Un documento no embebe el formato de otra capacidad.
- Un cambio de contrato compartido pasa por el integrador y un ADR.
- El panel de Ownais puede seguir mostrando cada capacidad como aplicación, o más adelante una aplicación `programa`. Esa decisión es del propietario.

### 5. Tareas futuras

| Tarea | Fase | Resultado |
| --- | --- | --- |
| SMC-INT-01 | SMC-F8 | Contrato del anfitrión congelado |
| SMC-INT-02 | SMC-F8 | Foto y sesión dentro del mismo programa |
| SMC-INT-03 | SMC-F9 | Manifiesto listo para un tercer módulo |

## Decisiones que necesita el propietario

1. Si el programa unificado sustituye a las apps sueltas o convive con ellas.
2. Si Ownais sigue siendo solo planificación o también nombra el programa.
3. Si una capacidad futura puede ser de otro medio (por ejemplo vídeo no musical) o solo del mismo estudio creativo.
4. Si el identificador de paquete del programa será nuevo (`com.masific.<programa>`) o reutilizará `com.masific.picnais`.

## Riesgos

- Si el anfitrión absorbe lógica de foto o de sesión, la tercera integración volverá a romper el núcleo.
- Si cada capacidad inventa su propio sistema de paneles, el programa se verá como dos apps pegadas.
- Si el panel de Masific mezcla el progreso de Picnais 1.0 con el de la integración, el porcentaje dejará de ser interpretable. Por eso la integración permanece en alcance futuro.
- Añadir capacidades sin manifiesto repetirá el trabajo de esta unificación.
