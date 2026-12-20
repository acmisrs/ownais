# Agent log template

File `logs/<agent>.json`. Append one session per working session; never edit earlier ones. Field rules are in the [planning model](../planning-model.md#3-entities).

```json
{
 "schemaVersion": 1,
 "agent": "grok",
 "sessions": [
  {
   "id": "grok-2027-01-05-1",
   "date": "2027-01-05",
   "model": "Grok 4.7",
   "tool": "Cursor",
   "prompt": "PCN-P07",
   "tasks": ["PCN-PRF-01"],
   "statusChanges": [
    { "task": "PCN-PRF-01", "from": "pending", "to": "in-progress", "at": "2027-01-05T09:00:00+01:00" },
    {
     "task": "PCN-PRF-01", "from": "in-progress", "to": "done", "at": "2027-01-05T13:00:00+01:00",
     "evidence": [
      { "criterion": 1, "kind": "test", "value": "swift test --filter ProfileValidationTests", "result": "14 tests passed" }
     ]
    }
   ],
   "decisions": [{ "id": "D-001", "text": "..." }],
   "problems": [{ "id": "X-001", "text": "...", "blocking": false, "resolved": true }],
   "requests": [{ "id": "R-001", "to": "claude", "text": "...", "status": "open" }],
   "changedFiles": ["Packages/PicnaisKit/Sources/Profiles/Validation.swift"],
   "verification": [{ "command": "swift test", "result": "passed" }],
   "summary": "Resumen en español para el propietario.",
   "handoff": "Hecho: ... Pendiente: ... Bloqueos: ... Decisiones: ... Siguiente paso: ..."
  }
 ]
}
```

Evidence needs one item per acceptance criterion of the task (criterion numbers start at 1).
