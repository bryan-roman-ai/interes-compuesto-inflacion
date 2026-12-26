# Tu ahorro vs. la inflación (Ecuador, LATAM y EE. UU.)

Simulador educativo estático (HTML, CSS y JavaScript puro, sin frameworks ni dependencias) que muestra la diferencia entre el **valor nominal** acumulado de un ahorro con aportes mensuales y su **poder adquisitivo real** en el tiempo frente a la inflación oficial histórica del Banco Mundial (`FP.CPI.TOTL.ZG`).

> **Herramienta educativa. No es asesoría financiera.**

---

## ¿Qué hace?

1. **Proyección de ahorro compuesto (nominal vs. real):** calcula mes a mes el capital aportado, el saldo nominal proyectado, el índice acumulado de precios, el valor real expresado en poder de compra de hoy y la brecha por inflación.
2. **Ecuación de Fisher:** calcula la tasa real efectiva anual exacta y la compara contra la aproximación lineal $r - \pi$.
3. **Regla del 72:** estima los años para duplicar el saldo nominal y el poder adquisitivo real (o los años en que se reduce a la mitad cuando la tasa real es negativa, así como el deterioro del efectivo sin invertir), comparándola contra el cálculo logarítmico exacto.
4. **Gráfico SVG hecho a mano:** traza las curvas de capital aportado, valor nominal, valor real y el área de erosión inflacionaria, con inspección interactiva por ratón y teclado.
5. **Selector de país y comparativa dolarización vs. monedas locales:** incluye **Ecuador (USD)**, **Colombia (COP)**, **Perú (PEN)**, **México (MXN)**, **Chile (CLP)**, **EE. UU. (USD)** y **España (EUR)**. Consulta en vivo la API pública del Banco Mundial (`FP.CPI.TOTL.ZG`) y cuenta con un respaldo local verificado y visible si la API no responde.
6. **Separación explícita de datos:** los montos de ahorro, plazo y rendimiento nominal aparecen etiquetados como **ejemplos editables ingresados por el usuario**, separados de las referencias oficiales de inflación del Banco Mundial.
7. **Diseño accesible y adaptable:** responsive, modo claro/oscuro, navegación por teclado y regiones `aria-live`.

---

## Fórmulas utilizadas

### 1. Capitalización mensual equivalente
A partir de una tasa efectiva anual nominal $r_{\text{nom}}$ (TEA) ingresada por el usuario, se obtiene la tasa mensual equivalente:

$$i_m = (1 + r_{\text{nom}})^{1/12} - 1$$

Con ahorro inicial $P_0$ y aporte mensual $C$ al cierre de cada mes durante $N = 12T$ meses:

$$V_{\text{nom}}(m) = V_{\text{nom}}(m-1)\cdot(1 + i_m) + C, \quad V_{\text{nom}}(0) = P_0$$

En forma cerrada para $i_m \neq 0$:

$$V_{\text{nom}}(T) = P_0(1 + i_m)^{12T} + C \cdot \frac{(1 + i_m)^{12T} - 1}{i_m}$$

### 2. Valor real (poder adquisitivo de hoy)
Con tasa de inflación anual $\pi$:

$$I(t) = (1 + \pi)^t, \qquad V_{\text{real}}(t) = \frac{V_{\text{nom}}(t)}{(1 + \pi)^t}$$

El poder de compra retenido por cada 100 unidades de efectivo sin invertir tras $T$ años es:

$$\text{Poder real}_{100}(T) = \frac{100}{(1 + \pi)^T}$$

### 3. Ecuación de Fisher (tasa real efectiva anual)

$$r_{\text{real}} = \frac{1 + r_{\text{nom}}}{1 + \pi} - 1$$

Aproximación lineal comparativa: $r_{\text{real, aprox}} = r_{\text{nom}} - \pi$.

### 4. Regla del 72 y cálculo exacto
Para una tasa anual porcentual $r_{\%} > 0$:

$$t_{72} = \frac{72}{r_{\%}}, \qquad t_{\text{exacto}} = \frac{\ln(2)}{\ln(1 + r)}$$

Para una tasa real negativa ($-100\% < r_{\%} < 0$), el tiempo en que se pierde la mitad del poder adquisitivo es $t_{72,\text{mitad}} = \frac{72}{|r_{\%}|}$ y $t_{\text{exacto}} = \frac{\ln(0{,}5)}{\ln(1 + r)}$.

---

## Fuentes oficiales y respaldo verificado

- **Indicador oficial:** Banco Mundial (World Development Indicators), indicador `FP.CPI.TOTL.ZG` — *"Inflation, consumer prices (annual %)"* (compilado desde FMI/IFS y oficinas estadísticas nacionales, como el INEC en Ecuador).
- **Portal oficial:** <https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=EC-CO-PE-MX-CL-US-ES>
- **Endpoint consultado por país:** `https://api.worldbank.org/v2/country/{ISO3}/indicator/FP.CPI.TOTL.ZG?format=json&per_page=20`
- **Fecha de corte oficial reportada por la API (`lastupdated`):** `2026-12-16` (descarga verificada el `2026-12-26`).

### Snapshot de respaldo local incluido en `app.js`

| País | Código | Régimen monetario | Último año oficial | Inflación anual oficial | Promedio oficial 5 años | Período promedio |
| :--- | :---: | :--- | :---: | ---: | ---: | :---: |
| Ecuador | `ECU` | Economía dolarizada (USD) | 2025 | 0,71 % (`0.7105`) | 1,61 % | 2021–2025 |
| Colombia | `COL` | Moneda local (COP) | 2025 | 5,14 % (`5.1422`) | 7,43 % | 2021–2025 |
| Perú | `PER` | Moneda local (PEN) | 2025 | 1,53 % (`1.5313`) | 4,52 % | 2021–2025 |
| México | `MEX` | Moneda local (MXN) | 2025 | 3,81 % (`3.8096`) | 5,53 % | 2021–2025 |
| Chile | `CHL` | Moneda local (CLP) | 2025 | 4,21 % (`4.2129`) | 6,45 % | 2021–2025 |
| EE. UU. | `USA` | Economía emisora (USD) | 2024* | 2,95 % (`2.9495`) | 4,20 % | 2020–2024 |
| España | `ESP` | Zona Euro (EUR) | 2025 | 2,67 % (`2.6733`) | 4,09 % | 2021–2025 |

*\*Nota: en el corte oficial `2026-12-16` de la API del Banco Mundial, el dato `2025` para `USA` figura como `null`, por lo que el último dato anual publicado es `2024`.*

**Política sobre parámetros de usuario:** el ahorro inicial, el aporte mensual, el rendimiento nominal (TEA) y el plazo son **ejemplos editables** definidos por la persona usuaria; no representan tasas oficiales de bancos, cooperativas ni del BCE/SEPS/Superintendencia de Bancos.

---

## Cómo ejecutar

### Abrir la aplicación
Es un sitio 100 % estático sin pasos de compilación. Puedes abrir `index.html` directamente en tu navegador o servir la carpeta localmente:

```bash
python3 -m http.server 8000
```

Luego abre <http://localhost:8000>.

### Ejecutar las pruebas automatizadas
Requiere Node.js (sin instalar paquetes adicionales):

```bash
node tests.js
```

El script valida las fórmulas matemáticas (contra expectativas calculadas de forma independiente con `Python Decimal`), el parser de la API del Banco Mundial, el respaldo oficial de los 7 países, la generación del SVG y las reglas del sitio estático. Finaliza con código de salida `0` si todo pasa y `1` si falla alguna prueba.

---

## Licencia

MIT — consulta el archivo [LICENSE](LICENSE).

Hecho por Bryan Román · [linkedin.com/in/bryan-roman-ai](https://www.linkedin.com/in/bryan-roman-ai)
