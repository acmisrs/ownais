# Presentation and interface

## Responsibility

PresentationContracts is the only surface the interface may use. AppKitUI owns windows, timeline drawing, look inspector chrome and Liquid Glass materials. It never owns engines.

## Dependencies

AppKitUI depends on PresentationContracts and AppKit. PresentationContracts depends on SessionDomain and LookDomain values. Forbidden for AppKitUI: Metal, DSP, AudioIO, ProfileStore, Document codecs.

## Public API

- Session snapshot: clips, junctions, mixer, transport position.
- Look snapshot: selected clip, recipe summary, preview lease identifier.
- Commands: import, move clip, set transition form, set mixer, select clip, apply look command, export.
- Layout preferences stay outside the document.

## Errors

Rejected commands return typed presentation errors. The interface displays them and does not retry engine calls.

## Resources

All AppKit mutation on MainActor. Preview leases released after presentation. Materials never enter exported pixels.

## Tests

UI tests run against fake presentation stores. A contract test proves AppKitUI sources import no engine modules. Replacing a panel must not change snapshot schemas.

## How to change

A snapshot field change is a presentation contract version bump by the integrator. Visual restyles stay inside AppKitUI.
