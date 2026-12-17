# Testy

Testy logiky přes `node:test` (Node 24, strip types):
`node --test testy/*.test.ts`. Typová kontrola: `tsc --noEmit`.
Kryjí PIN a SHA-256, zálohu/obnovu bez PINu, dovednostní model a
adaptaci, přepínače licence a offline platnost, shodu klíčů CZ/SK,
migraci úložiště a mise Samova lesa, Samova městečka i Samovy
dílny (`mestecko-mise.test.ts`: 27 misí/21 dovedností;
`dilna-mise.test.ts`: 30 misí/26 dovedností, odpovědi, variace
a počty vizuálů CZ/SK vč. SK rozšíření do 10 000, násobilka po
dvojicích, dělení se zbytkem, písemné pod sebou). Celkem 83/83
(ověřeno 17. 12. 2026).
