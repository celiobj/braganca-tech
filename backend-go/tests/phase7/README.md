# Benchmark HTTP público

O benchmark k6 abaixo consulta endpoints públicos do backend Go através do Nginx.
Os resultados históricos comparativos estão em
`migration/PHASE7_COMPARATIVE_REPORT.md`.

```powershell
k6 run tests/phase7/k6-public.js
```

Para apontar a uma stack local diferente:

```powershell
$env:TARGET_URL = "http://127.0.0.1:8080"
k6 run tests/phase7/k6-public.js
```
