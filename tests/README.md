# Local verification

Run the website as described in the [README](../README.md). The browser regression check requires Node.js 22+ and an installed Chromium-family browser, with no npm install.

```powershell
node tests/browser-smoke.mjs
```

The script defaults to Microsoft Edge in its standard Windows install path. Set `YOURDOMAIN_BROWSER` to a different Chromium executable when needed. Run in an environment that permits loopback connections for the temporary local static server and Chromium DevTools port. Optionally set `YOURDOMAIN_SCREENSHOTS` to a writable output directory to capture screenshots during the run.

The check runs Midnight and Fuchsia at 320, 360, 390, 430, 768, 1024 and 1440 CSS px. It covers theme persistence, pre-stylesheet restoration, keyboard switching, restricted local storage, 44 px interactive targets, clipping and overlap checks, focus, sampled contrast, search filters, concurrent checkout, both payment modes and request isolation. Save captures under `local/` to keep them outside the public artifact.

Run the isolated pricing and registration vectors using the Node built-in runner:

```powershell
node --test tests/registration-pricing.test.mjs
```

The test fixtures compare fixed and base-relative prices and model the commitment boundary without a blockchain. They do not exercise a production commitment encoding, EVM execution or gas.

For JavaScript syntax verification from PowerShell:

```powershell
Get-ChildItem data,js,tests -Recurse -File -Include *.js,*.mjs | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE) { exit $LASTEXITCODE }
}
```

For manual coverage, use the checklist in the [testing strategy](../docs/TESTING_STRATEGY.md). See the [v0.3.1 completion report](../docs/COMPLETION_REPORT_V0.3.1.md) for results and limits. Future contract coverage is specified in the [security testing plan](../docs/SECURITY_TESTING_PLAN.md).

