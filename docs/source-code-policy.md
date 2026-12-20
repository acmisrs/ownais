# Source code policy

## 1. Rule

Comments in source code are strictly prohibited in newly authored source files, tests, build scripts and maintained generated code, in every language: line comments, block comments, documentation comments and comment-based lint or compiler suppressions. Explanations, rationale and examples live in Markdown documents of this repository.

Exceptions: legal notices required by a license are preserved verbatim; unrelated existing files are not rewritten only to remove comments; shebang lines are not comments.

## 2. Writing without comments

Use descriptive names with units (`radiusPixels`, `timeoutMilliseconds`), small functions, typed errors, narrow interfaces and tests named after the behavior they prove. Lint exceptions go in the linter configuration with their reason recorded in Markdown.

## 3. Automated checks

| Scope | Tool | Command |
| --- | --- | --- |
| This repository (`tools/`, `tests/`, `panel/`, `build/panel/`) | `tools/check-source.mjs` with language-aware lexers for JavaScript, CSS, HTML, shell and C-family languages (Swift, Metal, C, C++, Kotlin, Java, Rust) | `npm run check:source` |
| Masific files added for Ownais | the same tool, `--root <masific> --policy <policy> <files>` | see [publication](publication.md) |
| Picnais code repository | `Tools/SourceCheck` (SwiftSyntax trivia for Swift, lexer for Metal), task `PCN-FND-07` | `swift run --package-path Tools/SourceCheck source-check .` |

The JavaScript lexer skips string, template and regular expression literals, so `"https://"` is not a comment. Scope is declared in `source-policy.json` (`authored`, `generated`, `exempt`); an exemption must name an exact file and its reason in this document.

Current exemptions: none.
