# Content security report

12 December 2026

All five acceptance checks passed. The runtime audit found 0 issues after the update. There were 0 new test failures and 0 changes to the directory tool list.

The baseline was a clean checkout of `main` at `1325c0a93af1fb5528e907410e39e63d1f7e7027`. Both runs used Node 24.19.0, npm 11.9.0 and a separate `npm ci` install.

## Alerts 62 to 69

Only the version, download URL and integrity value changed in these three lockfile entries.

```text
Alerts    Runtime package       Before      After
69        cross-spawn           7.0.6       7.1.1
64 to 68  hono                  4.13.14     4.13.16
62 to 63  @hono/node-server     2.1.5       2.1.6
```

Version 7.1.0 still falls within the affected range of a high severity advisory. Version 7.1.1 clears it. The same package also had a critical advisory. npm counts the package once at its highest severity.

## Audit

```text
Scope          Critical       High           Moderate       Total
               Before After   Before After   Before After   Before After
Full              1     0        0     0        5     3        6     3
Runtime only      1     0        0     0        2     0        3     0
```

The full `npm audit` returned exit code 1 both times. The runtime audit returned 1 before and 0 after. Both scopes had 0 low and 0 informational findings before and after.

## Full test suite

```text
npm test             Before    After
Total                 7650     7650
Passed                7608     7608
Failed                  39       39
Skipped by the suite     3        3
Cancelled                0        0
```

Both runs used the full test command with a reporter that recorded each result. I matched tests by file, line, column, name and occurrence for repeated cases. All 7650 outcomes matched. No test was added, removed or changed. Both runs returned exit code 1.

## Function bundles

I bundled all three configured functions with esbuild 0.28.2 using the same Node 22 target and ES module format. I compared the package names and versions that contributed bytes to each output and checked external imports.

```text
Function       Packages before   Packages after   Bytes before   Bytes after
api                         11               11        2886664       2886664
mcp                         12               12        2888926       2888926
usage-prune                  3                3          27490         27490
```

All three bundles matched byte for byte. None included any of the three updated dependencies in either run. All external imports were part of Node itself.

## Build

`npm run build` passed before and after with the configured current profile. Starting with an empty output directory produced 240 files each time. All 240 matched the committed files in both runs. The generated profile also matched. The repository build check passed on the branch.

## Directory tool list

After initialization, the bundled handler answered `tools/list` with HTTP 200 in both runs. I compared the complete JSON response bytes using the same request ID. The original handler and the local standard input server returned the same JSON as the bundle.

```text
                         Before    After
Tools                         9        9
Response bytes            37692    37692
```

The diff was empty. All 9 names, descriptions and input schemas matched byte for byte, in the same order. Both responses had this SHA256 digest.

```text
951003e7f3520c83d9f942a0fb645f45f5ec71a7ecee11921761d840faebbbb6
```

## Seen, not touched

The 3 moderate findings are in the development dependency chain for `linkedom`. They were present before the update.

An initial audit before the clean install counted 2 critical packages, including the parent SDK. The default cache was unavailable. The figures above use the same writable cache and completed installs on both sides.

The same 38 assertions failed in both runs. Field evaluations accounted for 30, text checks for 3, release contract checks for 2 and the customer result protocol, results and region integration checks for 1 each. The remaining failure came from the private field test runner. Its fixtures were unavailable. The suite also skipped the same 3 private scenarios automatically.
