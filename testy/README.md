# Testy

Testy logiky přes `node:test` (Node 24, strip types):
`node --test testy/*.test.ts`. Typová kontrola: `tsc --noEmit`.
Kryjí PIN a SHA-256, zálohu/obnovu bez PINu, dovednostní model a
adaptaci, přepínače licence a offline platnost, shodu klíčů CZ/SK,
migraci úložiště a mise Samova lesa i Samova městečka
(`mestecko-mise.test.ts`: 27 misí/21 dovedností, odpovědi,
variace a počty vizuálů CZ/SK, přechod přes desítku, pořadí
násobení 2, 3, 1, 0, 4, 5, 10, 6–9 a část celku). Celkem 38/38
(ověřeno 16. 12. 2026).
