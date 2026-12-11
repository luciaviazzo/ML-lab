# Conceptos de ML — ML Lab

Documento vivo: cada clase agregamos los conceptos nuevos que vamos viendo, a medida que los implementamos en el proyecto.

## Clase 2 — EDA, clasificación vs. regresión

### ¿Qué es el EDA (Exploratory Data Analysis)?

Antes de entrenar cualquier modelo de Machine Learning, hay que entender los datos. EDA es el paso de explorarlos para responder preguntas básicas antes de meterlos en un modelo "a ciegas".

Preguntas que responde el EDA que implementamos:

- **`n_rows`, `n_columns`**: ¿cuántos datos tengo? ¿alcanza para entrenar algo serio?
- **`dtypes`**: ¿qué tipo de dato es cada columna (texto, entero, decimal)? Los modelos de ML casi siempre necesitan números, no texto — si una columna es texto, en algún momento hay que convertirla (encoding).
- **`nulls`**: ¿hay datos faltantes? Un modelo no puede entrenarse con huecos; hay que decidir si se rellenan, se eliminan filas, o se elimina la columna.
- **`n_duplicate_rows`**: filas repetidas pueden sesgar el entrenamiento (el modelo "ve" ese dato más veces de las que debería).
- **`describe`**: estadísticas básicas (min, max, media, etc.) de cada columna — una foto rápida de escala y distribución.

### El "target" (columna objetivo)

En ML supervisado hay datos de entrada (*features*) y una columna que es lo que queremos **predecir**: el target. Ejemplos:
- Predecir si un email es spam → target = `spam` / `no spam`
- Predecir el precio de una casa → target = `precio`

### Clasificación vs. regresión

Es una de las primeras bifurcaciones en ML: determina qué modelo se puede usar y cómo se evalúa si funciona bien.

| | Clasificación | Regresión |
|---|---|---|
| Target es... | una categoría, de un conjunto finito y chico de opciones | un número continuo donde la magnitud importa |
| Ejemplos | `spam`/`no spam`, `perro`/`gato`/`pájaro`, `0`/`1` | precio de una casa, temperatura, edad |
| Nota | aunque esté codificado como número (`0`, `1`, `2`), sigue siendo una *etiqueta*, no una cantidad — decir que la clase `2` es "el doble" que la clase `1` no tiene sentido | acá sí tiene sentido comparar magnitudes: un valor "es más alto" que otro |

### El problema de inferir el tipo automáticamente

Cuando alguien sube un CSV, si el target viene como texto es obvio que es clasificación. Pero si viene como número, el dato por sí solo es ambiguo:

```
target_A: 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, ...   (miles de filas, solo dos valores posibles)
target_B: 150000, 230000, 89000, 310500, ...  (miles de filas, casi todos distintos)
```

`target_A` son clases (0/1) aunque sean números. `target_B` es un precio — regresión.

**Heurística usada**: comparar cuántos valores distintos tiene la columna.

- Pocos valores únicos (umbral: ≤ 20) → probablemente son categorías, aunque estén codificadas como números.
- Muchos valores únicos (> 20, casi todos distintos) → consistente con una magnitud continua.

Es una regla práctica, no infalible: el dato crudo no dice la intención real de quien armó el dataset. Por ejemplo, un target con 30 categorías distintas (p. ej. "tipo de producto") sería tratado —incorrectamente— como regresión con esta regla.

### ¿Qué es una heurística?

Una **heurística** es una regla práctica, rápida de aplicar, que *generalmente* da una buena respuesta — pero no está garantizada matemáticamente y puede fallar en casos particulares. Es distinto de un cálculo exacto.

Ejemplo de la vida diaria: ver a alguien con guardapolvo blanco en un hospital y asumir que es médico o enfermero. Funciona la mayoría de las veces, es rápido de aplicar, pero puede estar equivocado (podría ser alguien de mantenimiento, o un estudiante).

**Por qué usamos una acá**: no hay forma de saber con certeza matemática, solo mirando una columna de números, si representa categorías o una magnitud continua — el CSV no trae esa información, nadie etiquetó "esto es clasificación" en ningún lado. Por eso inventamos una regla aproximada basada en algo medible: cuántos valores distintos tiene la columna.

Por qué la regla (≤20 → clasificación) tiene sentido en la práctica:
- Las categorías tienden a repetirse mucho: con 10.000 filas de "¿compró o no?" solo hay 2 valores posibles repitiéndose todo el tiempo.
- Las magnitudes continuas tienden a ser casi todas distintas entre sí: con 10.000 filas de precios, es raro que dos casas cuesten exactamente lo mismo.

Por qué puede fallar, porque el número 20 es arbitrario (lo elegimos nosotros, no viene de ninguna ley matemática):
- Un target con 30 categorías reales (ej. "provincia de Argentina" tiene 24) sería tratado como regresión por error, porque 24 > 20.
- Un target de regresión con pocos valores posibles por casualidad (ej. "cantidad de hijos": 0 a 5, solo 6 valores distintos) sería tratado como clasificación, aunque conceptualmente sea más una cantidad que una categoría.

Idea clave: una heurística es un atajo razonable cuando no hay manera de "saber" la respuesta real a partir de los datos solos — el costo es que a veces se equivoca, y hay que ser consciente de eso.

### Por qué cada tipo necesita un resumen distinto

**Clasificación → balance de clases**: ¿cuántas filas hay de cada categoría? Importa porque si hay 950 filas de clase `0` y 50 de clase `1`, un modelo que siempre prediga `0` tendría 95% de precisión sin haber aprendido nada útil. Esto se llama **dataset desbalanceado**, uno de los problemas más comunes a detectar antes de entrenar.

**Regresión → distribución**: contar "valores únicos" no sirve (casi todos son distintos). Lo que importa es la forma de la distribución:
- **Estadísticas** (media, mediana, desvío estándar): dónde se centran los datos y cuán dispersos están.
- **Histograma**: divide el rango de valores en bins (cajones) y cuenta cuántas filas caen en cada uno — da una idea visual de la forma (¿pareja? ¿con pico? ¿sesgada?).

### Pendiente / para seguir pensando

- La heurística de 20 valores únicos es arbitraria — revisar si en algún dataset real del curso falla (ej. categorías con muchas clases).
