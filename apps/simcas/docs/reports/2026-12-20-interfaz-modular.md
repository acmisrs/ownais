# Interfaz modular y aislada

Informe de planificación. Define cómo cambiar la interfaz de Simcas más adelante sin perder funciones.

## Objetivo

Dejar la interfaz como un cliente sustituible de contratos de presentación.

## Alcance

Incluye la regla de dependencias, las pruebas de aislamiento y el orden para un rediseño futuro.

No incluye rediseñar ahora la interfaz ni introducir SwiftUI como anfitrión.

## Fases y tareas propuestas

1. SCS-FND-01 congela PresentationContracts.
2. SCS-UI-01 a SCS-UI-03 construyen AppKitUI solo contra esos contratos.
3. Una prueba de aislamiento falla si AppKitUI importa un motor.
4. Un rediseño futuro sustituye AppKitUI y el cableado de AppHost.

Los motores se prueban sin ventanas. Los looks y el audio no conocen paneles ni materiales.

## Decisiones que necesita el propietario

Si un rediseño futuro puede cambiar de AppKit a otro toolkit, o solo de disposición visual dentro de AppKit.

## Riesgos

- Un atajo que lea el mixer desde una vista acoplaría el rediseño al DSP.
- Guardar layout dentro del documento mezclaría preferencias e historial de undo.
